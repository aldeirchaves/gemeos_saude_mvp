import 'reflect-metadata';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AutenticacaoService } from '../src/modules/acesso/autenticacao.service';
import { AutenticacaoRepositorio } from '../src/modules/acesso/autenticacao.repositorio';
import { IdentidadesPacientes } from '../src/modules/pessoas/identidade.module';
import { EntregaRecuperacao } from '../src/modules/acesso/entrega-recuperacao';
import { IdentificadorSessao } from '../src/modules/acesso/identificador-sessao';
import { AutenticacaoController } from '../src/modules/acesso/autenticacao.controller';
import { gerarHashSenha, verificarSenha } from '../src/modules/acesso/senha';
import { cookieSessao, hashToken, lerToken, LimiteTentativas, validarOrigem, type RequisicaoAcesso } from '../src/modules/acesso/seguranca-http';

const municipio = '00000000-0000-4000-8000-000000000001';
const outroMunicipio = '00000000-0000-4000-8000-000000000002';
const paciente = '00000000-0000-4000-8000-000000000003';
const dados = { cpf: '52998224725', municipioId: municipio, senha: 'Senha-ficticia-123' };
const req = (cookie?: string): RequisicaoAcesso => ({ method: 'POST', socket: { remoteAddress: 'local' }, headers: { origin: 'http://localhost:8080', 'x-gemeos-client': 'web', cookie } });

beforeEach(() => {
  vi.stubEnv('NODE_ENV', 'development');
  vi.stubEnv('AUTH_RECUPERACAO_LOCAL', 'true');
  vi.stubEnv('AUTH_ORIGEM', 'http://localhost:8080');
  vi.stubEnv('CPF_CRIPTO_CHAVE', '11'.repeat(32));
  vi.stubEnv('CPF_HMAC_CHAVE', '22'.repeat(32));
  vi.stubEnv('MUNICIPIOS_AUTOCADASTRO', `${municipio}|Teste`);
});
afterEach(() => vi.unstubAllEnvs());

async function preparar() {
  let senhaHash = await gerarHashSenha(dados.senha);
  let reset: { hash: string; expira: number } | null = null;
  const sessoes = new Map<string, { municipio: string; expira: number }>();
  const repo = {
    senha: vi.fn(async () => senhaHash),
    criarSessao: vi.fn(async (m: string, p: string, s: string, hash: string) => {
      if (s !== senhaHash || p !== paciente) return false;
      sessoes.set(hash, { municipio: m, expira: Date.now() + 28800000 }); return true;
    }),
    sessao: vi.fn(async (m: string, hash: string) => {
      const s = sessoes.get(hash);
      return s && s.municipio === m && s.expira > Date.now() ? { pacienteId: paciente, municipioId: m, provisoria: false } : null;
    }),
    sair: vi.fn(async (_m: string, hash: string) => { sessoes.delete(hash); }),
    recuperar: vi.fn(async (_m: string, _p: string, hash: string) => { reset = { hash, expira: Date.now() + 900000 }; }),
    redefinir: vi.fn(async (_m: string, hash: string, senha: string) => {
      if (!reset || reset.hash !== hash || reset.expira <= Date.now()) return false;
      reset = null; senhaHash = senha; sessoes.clear(); return true;
    }),
  };
  const identidades = { buscar: vi.fn(async () => ({ id: paciente, email: 'teste@exemplo.invalid' })) };
  const entrega = { verificarDisponibilidade: vi.fn(), enviar: vi.fn(async () => undefined) };
  const servico = new AutenticacaoService(identidades as unknown as IdentidadesPacientes, repo as unknown as AutenticacaoRepositorio, entrega as unknown as EntregaRecuperacao);
  return { servico, repo, identidades, entrega, sessoes };
}

describe('login e sessão de paciente', () => {
  it('autentica a senha do cadastro e deriva o perfil da sessão, sem id enviado pela tela', async () => {
    const { servico, repo } = await preparar();
    const token = await servico.entrar({ ...dados, pacienteId: 'outro-paciente' }, 'local');
    expect(token).toMatch(new RegExp(`^${municipio}\\.[0-9a-f]{64}$`));
    expect(repo.criarSessao.mock.calls[0][3]).not.toContain(token.split('.')[1]);
    const identificador = new IdentificadorSessao(req(`gemeos_sessao=${token}`), repo as unknown as AutenticacaoRepositorio);
    expect(await identificador.identificar()).toEqual({ pacienteId: paciente, municipioId: municipio, provisoria: false });
    expect(await new IdentificadorSessao(req(`gemeos_sessao=${token.replace(municipio, outroMunicipio)}`), repo as unknown as AutenticacaoRepositorio).identificar()).toBeNull();
    expect(await new IdentificadorSessao(req(`gemeos_sessao=${municipio}.${'0'.repeat(64)}`), repo as unknown as AutenticacaoRepositorio).identificar()).toBeNull();
  });
  it('retorna o mesmo erro para senha errada e conta inexistente', async () => {
    const { servico, identidades, repo } = await preparar();
    await expect(servico.entrar({ ...dados, senha: 'errada' }, 'local')).rejects.toThrow('CPF ou senha inválidos.');
    identidades.buscar.mockResolvedValueOnce(null as never);
    await expect(servico.entrar(dados, 'local')).rejects.toThrow('CPF ou senha inválidos.');
    expect(repo.criarSessao).not.toHaveBeenCalled();
  });
  it('rejeita município não habilitado antes de consultar dados', async () => {
    const { servico, identidades } = await preparar();
    await expect(servico.entrar({ ...dados, municipioId: outroMunicipio }, 'local')).rejects.toThrow();
    expect(identidades.buscar).not.toHaveBeenCalled();
  });
  it('logout revoga o token e limpa o cookie sem devolver seu segredo no corpo', async () => {
    const { servico, repo } = await preparar();
    const controller = new AutenticacaoController(servico, repo as unknown as AutenticacaoRepositorio);
    const setHeader = vi.fn();
    expect(await controller.entrar(dados, req(), { setHeader })).toEqual({ mensagem: 'Acesso autorizado.' });
    const cookie = setHeader.mock.calls[0][1] as string;
    expect(cookie).toContain('HttpOnly; SameSite=Strict');
    await controller.sair(req(cookie.split(';')[0]), { setHeader });
    expect(await new IdentificadorSessao(req(cookie.split(';')[0]), repo as unknown as AutenticacaoRepositorio).identificar()).toBeNull();
    expect(setHeader.mock.calls[1][1]).toContain('Max-Age=0');
  });
});

describe('recuperação local', () => {
  it('usa código de uso único, troca a senha e revoga sessões anteriores', async () => {
    const { servico, repo, entrega } = await preparar();
    const anterior = await servico.entrar(dados, 'local');
    const resposta = await servico.recuperar(dados, 'local');
    expect(Object.keys(resposta)).toEqual(['mensagem']);
    const codigo = (entrega.enviar.mock.calls[0] as unknown as string[])[1];
    expect(repo.recuperar.mock.calls[0][2]).toBe(hashToken(codigo.split('.')[1]));
    await servico.redefinir({ codigo, senha: 'Nova-senha-ficticia-123' }, 'local');
    expect(await new IdentificadorSessao(req(`gemeos_sessao=${anterior}`), repo as unknown as AutenticacaoRepositorio).identificar()).toBeNull();
    await expect(servico.entrar(dados, 'local')).rejects.toThrow();
    await expect(servico.entrar({ ...dados, senha: 'Nova-senha-ficticia-123' }, 'local')).resolves.toMatch(/\.[0-9a-f]{64}$/);
    await expect(servico.redefinir({ codigo, senha: dados.senha }, 'local')).rejects.toMatchObject({
      response: { erro: 'codigo_invalido', mensagem: 'Código inválido ou expirado.' },
    });
  });
  it('não confirma se a conta existe e não produz código para desconhecidos', async () => {
    const { servico, identidades, entrega } = await preparar();
    const conhecido = await servico.recuperar(dados, 'local');
    entrega.enviar.mockClear(); identidades.buscar.mockResolvedValueOnce(null as never);
    expect(await servico.recuperar(dados, 'local')).toEqual(conhecido);
    expect(entrega.enviar).not.toHaveBeenCalled();
  });
  it('código expirado não altera a senha', async () => {
    const { servico, entrega, repo } = await preparar();
    await servico.recuperar(dados, 'local');
    const codigo = (entrega.enviar.mock.calls[0] as unknown as string[])[1];
    const relogio = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 901000);
    try { await expect(servico.redefinir({ codigo, senha: 'Nova-senha-ficticia-123' }, 'local')).rejects.toThrow(); }
    finally { relogio.mockRestore(); }
    expect(await verificarSenha(dados.senha, await repo.senha())).toBe(true);
  });
  it('bloqueia entrega local em produção e quando não habilitada', () => {
    const entrega = new EntregaRecuperacao();
    vi.stubEnv('NODE_ENV', 'production'); expect(() => entrega.verificarDisponibilidade()).toThrow();
    vi.stubEnv('NODE_ENV', 'development'); vi.stubEnv('AUTH_RECUPERACAO_LOCAL', 'false');
    expect(() => entrega.verificarDisponibilidade()).toThrow();
  });
});

describe('proteções HTTP', () => {
  it('rejeita mutação por outra origem e sem cabeçalho; cookie HTTPS é Secure', () => {
    expect(() => validarOrigem(req())).not.toThrow();
    const outra = req(); outra.headers.origin = 'https://outro.invalid'; expect(() => validarOrigem(outra)).toThrow();
    const simples = req(); delete simples.headers['x-gemeos-client']; expect(() => validarOrigem(simples)).toThrow();
    vi.stubEnv('AUTH_ORIGEM', 'https://saude.exemplo.invalid'); expect(cookieSessao('exemplo')).toContain('; Secure');
    expect(lerToken('invalido')).toBeNull();
  });
  it('limita tentativas e libera após a janela', () => {
    const limite = new LimiteTentativas();
    limite.verificar('conta', 1, 0); expect(() => limite.verificar('conta', 1, 1)).toThrow();
    expect(() => limite.verificar('conta', 1, 900001)).not.toThrow();
  });
});
