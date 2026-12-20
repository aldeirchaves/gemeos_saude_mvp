import { BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { verificarSenha } from '../src/modules/acesso/senha';
import type { ConfigAutocadastro } from '../src/modules/pessoas/autocadastro/config';
import { AutocadastroService } from '../src/modules/pessoas/autocadastro/autocadastro.service';
import {
  CpfJaCadastradoError,
  PacientesRepositorio,
  type NovoPaciente,
} from '../src/modules/pessoas/autocadastro/pacientes.repositorio';
import { decifrarCpf } from '../src/modules/pessoas/autocadastro/protecao-cpf';
import { TERMO_LGPD } from '../src/modules/pessoas/autocadastro/termo';

// Somente dados fictícios. O CPF abaixo tem dígito verificador válido por construção
// (base 111444777), mas é um número de exemplo, não de uma pessoa.
const CPF_FICTICIO = '11144477735';
const CPF_FICTICIO_MASCARADO = '111.444.777-35';
const CPF_INVALIDO = '11144477736';
const MUNICIPIO_A = '00000000-0000-4000-8000-0000000000a1';
const MUNICIPIO_B = '00000000-0000-4000-8000-0000000000b2';

const config: ConfigAutocadastro = {
  chaveCriptografia: Buffer.alloc(32, 1),
  chaveHmac: Buffer.alloc(32, 2),
  chaveVersao: 1,
  municipios: [
    { id: MUNICIPIO_A, nome: 'Município Fictício A' },
    { id: MUNICIPIO_B, nome: 'Município Fictício B' },
  ],
};

// Repositório em memória: imita o índice único global do banco sobre o hash do CPF.
class RepositorioEmMemoria extends PacientesRepositorio {
  gravados: NovoPaciente[] = [];
  async criarAutocadastro(dados: NovoPaciente): Promise<void> {
    const hash = dados.cpfHash.toString('hex');
    if (this.gravados.some((g) => g.cpfHash.toString('hex') === hash)) throw new CpfJaCadastradoError();
    this.gravados.push(dados);
  }
}

function criarServico(lerConfig: () => ConfigAutocadastro | null = () => config) {
  const repositorio = new RepositorioEmMemoria();
  return { repositorio, servico: new AutocadastroService(repositorio, lerConfig) };
}

function corpoValido(extra: Record<string, unknown> = {}) {
  return {
    nomeCompleto: 'Maria Exemplo da Silva',
    cpf: CPF_FICTICIO_MASCARADO,
    dataNascimento: '1990-01-01',
    municipioId: MUNICIPIO_A,
    telefone: '(21) 90000-0000',
    email: 'maria.exemplo@exemplo.invalid',
    senha: 'senha-ficticia-123',
    aceiteLgpd: true,
    termoVersao: TERMO_LGPD.versao,
    ...extra,
  };
}

async function erroDe(promessa: Promise<unknown>): Promise<BadRequestException | ServiceUnavailableException> {
  try {
    await promessa;
  } catch (e) {
    return e as BadRequestException;
  }
  throw new Error('era esperado um erro');
}

describe('autocadastro de paciente', () => {
  it('cadastra com dados válidos e protege CPF e senha', async () => {
    const { servico, repositorio } = criarServico();
    const resposta = await servico.cadastrar(corpoValido());

    expect(resposta).toEqual({ mensagem: 'Cadastro realizado com sucesso.' });
    expect(repositorio.gravados).toHaveLength(1);
    const g = repositorio.gravados[0];
    expect(g.municipioId).toBe(MUNICIPIO_A);
    expect(g.nomeCompleto).toBe('Maria Exemplo da Silva');
    expect(g.telefone).toBe('21900000000');
    // CPF: cifrado (volta ao original só com a chave) e com HMAC de 32 bytes.
    expect(g.cpfCifrado.includes(Buffer.from(CPF_FICTICIO))).toBe(false);
    expect(decifrarCpf(g.cpfCifrado, config.chaveCriptografia)).toBe(CPF_FICTICIO);
    expect(g.cpfHash).toHaveLength(32);
    expect(g.cpfChaveVersao).toBe(1);
    // Senha: só o hash scrypt, e ele confere com a senha original.
    expect(g.senhaHash.startsWith('scrypt$')).toBe(true);
    expect(g.senhaHash).not.toContain('senha-ficticia-123');
    expect(await verificarSenha('senha-ficticia-123', g.senhaHash)).toBe(true);
    expect(await verificarSenha('outra-senha-qualquer', g.senhaHash)).toBe(false);
    // Consentimento: versão e finalidade do termo.
    expect(g.termoVersao).toBe(TERMO_LGPD.versao);
    expect(g.finalidade).toBe(TERMO_LGPD.finalidade);
  });

  it('recusa CPF inválido sem repetir o número na resposta', async () => {
    const { servico, repositorio } = criarServico();
    const erro = await erroDe(servico.cadastrar(corpoValido({ cpf: CPF_INVALIDO })));

    expect(erro).toBeInstanceOf(BadRequestException);
    const texto = JSON.stringify(erro.getResponse());
    expect(texto).toContain('CPF inválido');
    expect(texto).not.toContain(CPF_INVALIDO);
    expect(texto).not.toContain('11144477');
    expect(repositorio.gravados).toHaveLength(0);
  });

  it.each([
    ['CPF com todos os dígitos iguais', '111.111.111-11'],
    ['CPF curto', '123'],
    ['CPF vazio', ''],
  ])('recusa %s', async (_nome, cpf) => {
    const { servico } = criarServico();
    const erro = await erroDe(servico.cadastrar(corpoValido({ cpf })));
    expect(JSON.stringify(erro.getResponse())).toContain('CPF inválido');
  });

  it.each([
    ['aceite false', { aceiteLgpd: false }],
    ['aceite ausente', { aceiteLgpd: undefined }],
    ['aceite como texto', { aceiteLgpd: 'true' }],
  ])('recusa o cadastro sem aceite LGPD (%s)', async (_nome, extra) => {
    const { servico, repositorio } = criarServico();
    const erro = await erroDe(servico.cadastrar(corpoValido(extra)));

    expect(erro).toBeInstanceOf(BadRequestException);
    expect((erro.getResponse() as { campos: Record<string, string> }).campos.aceiteLgpd).toContain('aceitar');
    expect(repositorio.gravados).toHaveLength(0);
  });

  it('recusa versão do termo diferente da atual', async () => {
    const { servico } = criarServico();
    const erro = await erroDe(servico.cadastrar(corpoValido({ termoVersao: 'v-antiga' })));
    expect((erro.getResponse() as { campos: Record<string, string> }).campos.termoVersao).toBeDefined();
  });

  it('recusa CPF duplicado com erro genérico, sem revelar município nem confirmar existência', async () => {
    const { servico, repositorio } = criarServico();
    await servico.cadastrar(corpoValido());

    // Mesmo CPF em outro município: o banco tem índice único global.
    const erro = await erroDe(servico.cadastrar(corpoValido({ municipioId: MUNICIPIO_B })));

    expect(erro).toBeInstanceOf(BadRequestException);
    const resposta = erro.getResponse() as { erro: string; mensagem: string };
    expect(resposta).toEqual({
      erro: 'cadastro_nao_concluido',
      mensagem: 'Não foi possível concluir o cadastro com os dados informados.',
    });
    const texto = JSON.stringify(resposta);
    expect(texto).not.toContain(MUNICIPIO_A);
    expect(texto).not.toContain(MUNICIPIO_B);
    expect(texto).not.toContain('11144477');
    expect(texto.toLowerCase()).not.toContain('já cadastrado');
    expect(repositorio.gravados).toHaveLength(1);
  });

  it('recusa município fora da lista permitida', async () => {
    const { servico, repositorio } = criarServico();
    const erro = await erroDe(
      servico.cadastrar(corpoValido({ municipioId: '00000000-0000-4000-8000-0000000000ff' })),
    );
    expect((erro.getResponse() as { campos: Record<string, string> }).campos.municipioId).toBeDefined();
    expect(repositorio.gravados).toHaveLength(0);
  });

  it('exige telefone ou e-mail', async () => {
    const { servico } = criarServico();
    const erro = await erroDe(servico.cadastrar(corpoValido({ telefone: '', email: '' })));
    expect((erro.getResponse() as { campos: Record<string, string> }).campos.contato).toBeDefined();
  });

  it('aceita só telefone ou só e-mail', async () => {
    const { servico, repositorio } = criarServico();
    await servico.cadastrar(corpoValido({ email: '' }));
    await servico.cadastrar(corpoValido({ cpf: '52998224725', telefone: '' }));
    expect(repositorio.gravados).toHaveLength(2);
    expect(repositorio.gravados[0].email).toBeNull();
    expect(repositorio.gravados[1].telefone).toBeNull();
  });

  it('recusa senha curta, data futura e data inexistente', async () => {
    const { servico } = criarServico();
    const erro = await erroDe(
      servico.cadastrar(corpoValido({ senha: 'curta', dataNascimento: '2999-01-01' })),
    );
    const campos = (erro.getResponse() as { campos: Record<string, string> }).campos;
    expect(campos.senha).toBeDefined();
    expect(campos.dataNascimento).toBeDefined();
    const erro2 = await erroDe(servico.cadastrar(corpoValido({ dataNascimento: '1990-02-30' })));
    expect((erro2.getResponse() as { campos: Record<string, string> }).campos.dataNascimento).toBeDefined();
  });

  it('recusa corpo que não é um objeto', async () => {
    const { servico } = criarServico();
    await expect(servico.cadastrar(null)).rejects.toBeInstanceOf(BadRequestException);
    await expect(servico.cadastrar('texto')).rejects.toBeInstanceOf(BadRequestException);
  });

  it('fica indisponível (503) quando as chaves não estão configuradas', async () => {
    const { servico } = criarServico(() => null);
    await expect(servico.cadastrar(corpoValido())).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(() => servico.configPublica()).toThrow(ServiceUnavailableException);
  });

  it('a configuração pública traz municípios e termo, sem chaves', () => {
    const { servico } = criarServico();
    const publica = servico.configPublica();
    expect(publica.municipios).toHaveLength(2);
    expect(publica.termo.versao).toBe(TERMO_LGPD.versao);
    expect(JSON.stringify(publica)).not.toContain('chave');
  });
});
