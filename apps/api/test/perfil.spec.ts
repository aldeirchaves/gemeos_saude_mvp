import { BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import {
  IdentificadorPaciente,
  IdentificadorPacienteDev,
  type SessaoPaciente,
} from '../src/modules/acesso/sessao-paciente';
import {
  ContatoObrigatorioError,
  PerfilRepositorio,
  type Perfil,
} from '../src/modules/pessoas/perfil/perfil.repositorio';
import { PerfilService } from '../src/modules/pessoas/perfil/perfil.service';
import type { AlteracoesPerfil } from '../src/modules/pessoas/perfil/validacao-perfil';

// Somente dados fictícios.
const MUNICIPIO_A = '00000000-0000-4000-8000-0000000000a1';
const MUNICIPIO_B = '00000000-0000-4000-8000-0000000000b2';
const PACIENTE_A = '00000000-0000-4000-8000-00000000a001'; // do município A
const PACIENTE_B = '00000000-0000-4000-8000-00000000b001'; // do município B

interface Auditoria {
  municipioId: string;
  atorId: string;
  pacienteId: string;
  acao: string;
  resultado: string;
}

// Repositório em memória: imita a regra do banco (município no WHERE) e a auditoria de cada acesso.
class RepositorioEmMemoria extends PerfilRepositorio {
  auditoria: Auditoria[] = [];
  pacientes = new Map<string, Perfil & { municipioId: string }>([
    [
      PACIENTE_A,
      { municipioId: MUNICIPIO_A, nomeCompleto: 'Maria Exemplo da Silva', dataNascimento: '1990-01-01', telefone: '21900000000', email: 'maria.exemplo@exemplo.invalid' },
    ],
    [
      PACIENTE_B,
      { municipioId: MUNICIPIO_B, nomeCompleto: 'João Exemplo de Souza', dataNascimento: '1985-05-05', telefone: '22911111111', email: null },
    ],
  ]);

  private achar(s: SessaoPaciente) {
    const p = this.pacientes.get(s.pacienteId);
    return p && p.municipioId === s.municipioId ? p : undefined;
  }
  private auditar(s: SessaoPaciente, acao: string, achou: boolean) {
    this.auditoria.push({ municipioId: s.municipioId, atorId: s.pacienteId, pacienteId: s.pacienteId, acao, resultado: achou ? 'permitido' : 'negado' });
  }
  private visao(p: Perfil): Perfil {
    return { nomeCompleto: p.nomeCompleto, dataNascimento: p.dataNascimento, telefone: p.telefone, email: p.email };
  }

  async obter(s: SessaoPaciente) {
    const p = this.achar(s);
    this.auditar(s, 'leitura', !!p);
    return p ? this.visao(p) : null;
  }
  async atualizar(s: SessaoPaciente, a: AlteracoesPerfil) {
    const p = this.achar(s);
    if (p) {
      const novo = { ...p, ...a };
      if (novo.telefone === null && novo.email === null) throw new ContatoObrigatorioError();
      this.pacientes.set(s.pacienteId, novo);
    }
    this.auditar(s, 'alteracao', !!p);
    return p ? this.visao(this.pacientes.get(s.pacienteId)!) : null;
  }
}

class IdentificadorFixo extends IdentificadorPaciente {
  constructor(private readonly sessao: SessaoPaciente | null) {
    super();
  }
  identificar() {
    return this.sessao;
  }
}

const sessaoA: SessaoPaciente = { pacienteId: PACIENTE_A, municipioId: MUNICIPIO_A, provisoria: true };

function criar(sessao: SessaoPaciente | null = sessaoA) {
  const repositorio = new RepositorioEmMemoria();
  return { repositorio, servico: new PerfilService(new IdentificadorFixo(sessao), repositorio) };
}

async function erroDe(p: Promise<unknown>) {
  try {
    await p;
  } catch (e) {
    return e as BadRequestException;
  }
  throw new Error('era esperado um erro');
}

describe('perfil do paciente', () => {
  it('consulta o próprio perfil, sem CPF, e audita a leitura', async () => {
    const { servico, repositorio } = criar();
    const perfil = await servico.consultar();
    expect(perfil.nomeCompleto).toBe('Maria Exemplo da Silva');
    expect(Object.keys(perfil).sort()).toEqual(['dataNascimento', 'email', 'nomeCompleto', 'sessaoProvisoria', 'telefone']);
    expect(repositorio.auditoria).toEqual([
      { municipioId: MUNICIPIO_A, atorId: PACIENTE_A, pacienteId: PACIENTE_A, acao: 'leitura', resultado: 'permitido' },
    ]);
  });

  it('edita telefone e e-mail válidos e audita a alteração sem dado pessoal no registro', async () => {
    const { servico, repositorio } = criar();
    const perfil = await servico.editar({ telefone: '(21) 98888-7766', email: 'NOVO.Exemplo@Exemplo.invalid' });
    expect(perfil.telefone).toBe('21988887766');
    expect(perfil.email).toBe('novo.exemplo@exemplo.invalid');
    expect(perfil.nomeCompleto).toBe('Maria Exemplo da Silva'); // não enviado, não muda
    const registro = JSON.stringify(repositorio.auditoria);
    expect(repositorio.auditoria[0]).toMatchObject({ acao: 'alteracao', resultado: 'permitido' });
    for (const dado of ['21988887766', 'novo.exemplo', 'Maria', '(21)']) expect(registro).not.toContain(dado);
  });

  it('edita o nome', async () => {
    const { servico } = criar();
    expect((await servico.editar({ nomeCompleto: '  Maria   Exemplo Santos ' })).nomeCompleto).toBe('Maria Exemplo Santos');
  });

  it.each([
    ['cpf', { cpf: '11144477735' }],
    ['dataNascimento', { dataNascimento: '2000-01-01' }],
    ['municipioId', { municipioId: MUNICIPIO_B }],
  ])('recusa alterar %s e não grava nada', async (campo, extra) => {
    const { servico, repositorio } = criar();
    const erro = await erroDe(servico.editar({ telefone: '21977776666', ...extra }));
    expect(erro).toBeInstanceOf(BadRequestException);
    const resposta = erro.getResponse() as { campos: Record<string, string> };
    expect(resposta.campos[campo]).toContain('não pode ser alterado');
    const texto = JSON.stringify(resposta);
    expect(texto).not.toContain('11144477735');
    expect(texto).not.toContain(MUNICIPIO_B);
    expect(repositorio.pacientes.get(PACIENTE_A)!.telefone).toBe('21900000000'); // nada mudou
    expect(repositorio.auditoria).toHaveLength(0); // recusado antes de tocar no dado
  });

  it('recusa campo desconhecido, corpo vazio e valores inválidos', async () => {
    const { servico } = criar();
    expect(((await erroDe(servico.editar({ qualquer: 1 }))).getResponse() as { campos: Record<string, string> }).campos.corpo).toBeDefined();
    expect(((await erroDe(servico.editar({}))).getResponse() as { campos: Record<string, string> }).campos.corpo).toBeDefined();
    const campos = ((await erroDe(servico.editar({ telefone: '123', email: 'sem-arroba', nomeCompleto: 'A' }))).getResponse() as { campos: Record<string, string> }).campos;
    expect(Object.keys(campos).sort()).toEqual(['email', 'nomeCompleto', 'telefone']);
  });

  it('não deixa o paciente ficar sem nenhum contato', async () => {
    const { servico, repositorio } = criar();
    await servico.editar({ email: '' }); // ainda tem telefone: ok
    const erro = await erroDe(servico.editar({ telefone: '' }));
    expect((erro.getResponse() as { campos: Record<string, string> }).campos.contato).toBeDefined();
    expect(repositorio.pacientes.get(PACIENTE_A)!.telefone).toBe('21900000000');
  });

  it('paciente de outro município não acessa: mesma sessão com o município errado recebe 404 e fica auditado como negado', async () => {
    // Identificação com o id do paciente A, mas município B (ex.: sessão adulterada ou erro de configuração).
    const cruzada: SessaoPaciente = { pacienteId: PACIENTE_A, municipioId: MUNICIPIO_B, provisoria: true };
    const { servico, repositorio } = criar(cruzada);
    await expect(servico.consultar()).rejects.toBeInstanceOf(NotFoundException);
    await expect(servico.editar({ telefone: '21955554444' })).rejects.toBeInstanceOf(NotFoundException);
    expect(repositorio.pacientes.get(PACIENTE_A)!.telefone).toBe('21900000000');
    expect(repositorio.auditoria.map((a) => a.resultado)).toEqual(['negado', 'negado']);
  });

  it('cada sessão só enxerga o próprio paciente (A não lê B)', async () => {
    const repositorio = new RepositorioEmMemoria();
    const servicoB = new PerfilService(
      new IdentificadorFixo({ pacienteId: PACIENTE_B, municipioId: MUNICIPIO_B, provisoria: true }),
      repositorio,
    );
    const perfilB = await servicoB.consultar();
    expect(perfilB.nomeCompleto).toBe('João Exemplo de Souza');
    expect(JSON.stringify(perfilB)).not.toContain('Maria');
  });

  it('sem sessão, responde 401 e não toca no repositório', async () => {
    const { servico, repositorio } = criar(null);
    await expect(servico.consultar()).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(servico.editar({ telefone: '21900000000' })).rejects.toBeInstanceOf(UnauthorizedException);
    expect(repositorio.auditoria).toHaveLength(0);
  });
});

describe('identificação provisória de desenvolvimento', () => {
  const ids = { PERFIL_DEV_PACIENTE_ID: PACIENTE_A, PERFIL_DEV_MUNICIPIO_ID: MUNICIPIO_A };
  const dev = new IdentificadorPacienteDev();

  it('fica desligada por padrão', () => {
    expect(dev.identificar({ ...ids, NODE_ENV: 'development' } as NodeJS.ProcessEnv)).toBeNull();
  });

  it('só liga com a variável E em desenvolvimento', () => {
    const sessao = dev.identificar({ ...ids, PERFIL_IDENTIFICACAO_DEV: 'true', NODE_ENV: 'development' } as NodeJS.ProcessEnv);
    expect(sessao).toEqual({ pacienteId: PACIENTE_A, municipioId: MUNICIPIO_A, provisoria: true });
  });

  it.each(['production', 'test', undefined])('fica desligada com NODE_ENV=%s mesmo com a variável', (nodeEnv) => {
    expect(dev.identificar({ ...ids, PERFIL_IDENTIFICACAO_DEV: 'true', NODE_ENV: nodeEnv } as NodeJS.ProcessEnv)).toBeNull();
  });

  it('exige UUIDs válidos', () => {
    const env = { PERFIL_IDENTIFICACAO_DEV: 'true', NODE_ENV: 'development', PERFIL_DEV_PACIENTE_ID: 'abc', PERFIL_DEV_MUNICIPIO_ID: MUNICIPIO_A };
    expect(dev.identificar(env as NodeJS.ProcessEnv)).toBeNull();
  });
});
