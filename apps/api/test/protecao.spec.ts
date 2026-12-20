import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { gerarHashSenha, verificarSenha } from '../src/modules/acesso/senha';
import { carregarConfig } from '../src/modules/pessoas/autocadastro/config';
import { cifrarCpf, decifrarCpf, hashCpf } from '../src/modules/pessoas/autocadastro/protecao-cpf';
import { cpfValido, normalizarCpf } from '../src/modules/pessoas/cpf';
import { FiltroExcecoesSeguro } from '../src/comum/filtro-excecoes';

describe('CPF', () => {
  it('valida pelo dígito verificador', () => {
    expect(cpfValido('11144477735')).toBe(true);
    expect(cpfValido('52998224725')).toBe(true);
    expect(cpfValido('11144477736')).toBe(false);
    expect(cpfValido('00000000000')).toBe(false);
    expect(cpfValido('1114447773')).toBe(false);
  });

  it('normaliza removendo máscara', () => {
    expect(normalizarCpf('111.444.777-35')).toBe('11144477735');
  });
});

describe('proteção do CPF', () => {
  const chaveA = Buffer.alloc(32, 7);
  const chaveB = Buffer.alloc(32, 9);

  it('cifra de forma aleatória e decifra com a mesma chave', () => {
    const c1 = cifrarCpf('11144477735', chaveA);
    const c2 = cifrarCpf('11144477735', chaveA);
    expect(c1.equals(c2)).toBe(false);
    expect(decifrarCpf(c1, chaveA)).toBe('11144477735');
    expect(() => decifrarCpf(c1, chaveB)).toThrow();
  });

  it('o HMAC é estável, tem 32 bytes e muda com a chave', () => {
    expect(hashCpf('11144477735', chaveA).equals(hashCpf('11144477735', chaveA))).toBe(true);
    expect(hashCpf('11144477735', chaveA)).toHaveLength(32);
    expect(hashCpf('11144477735', chaveA).equals(hashCpf('11144477735', chaveB))).toBe(false);
  });
});

describe('hash de senha', () => {
  it('usa sal aleatório e confere a senha correta', async () => {
    const h1 = await gerarHashSenha('senha-ficticia-123');
    const h2 = await gerarHashSenha('senha-ficticia-123');
    expect(h1).not.toBe(h2);
    expect(await verificarSenha('senha-ficticia-123', h1)).toBe(true);
    expect(await verificarSenha('senha-errada-123', h1)).toBe(false);
  });
});

describe('configuração', () => {
  const base = {
    CPF_CRIPTO_CHAVE: '01'.repeat(32),
    CPF_HMAC_CHAVE: '02'.repeat(32),
    MUNICIPIOS_AUTOCADASTRO: '00000000-0000-4000-8000-0000000000a1|Município Fictício',
  };

  it('carrega com chaves e município válidos', () => {
    const config = carregarConfig(base);
    expect(config?.municipios).toHaveLength(1);
    expect(config?.chaveVersao).toBe(1);
  });

  it.each([
    ['sem chave de criptografia', { ...base, CPF_CRIPTO_CHAVE: undefined }],
    ['chave curta', { ...base, CPF_HMAC_CHAVE: 'abc' }],
    ['mesma chave nas duas funções', { ...base, CPF_HMAC_CHAVE: base.CPF_CRIPTO_CHAVE }],
    ['sem município', { ...base, MUNICIPIOS_AUTOCADASTRO: '' }],
  ])('retorna nulo %s', (_nome, env) => {
    expect(carregarConfig(env as NodeJS.ProcessEnv)).toBeNull();
  });
});

describe('filtro de exceções', () => {
  function executar(excecao: unknown) {
    const saida: { status?: number; corpo?: unknown } = {};
    const resposta = {
      status(codigo: number) {
        saida.status = codigo;
        return this;
      },
      json(corpo: unknown) {
        saida.corpo = corpo;
      },
    };
    const host = { switchToHttp: () => ({ getResponse: () => resposta }) };
    new FiltroExcecoesSeguro().catch(excecao, host as never);
    return saida;
  }

  it('não devolve o trecho do corpo em erro de JSON malformado', () => {
    const erroJson = Object.assign(new SyntaxError('Unexpected token, "{cpf: 11144477735" is not valid JSON'), {
      status: 400,
      type: 'entity.parse.failed',
    });
    const saida = executar(erroJson);
    expect(saida.status).toBe(400);
    expect(JSON.stringify(saida.corpo)).not.toContain('11144477735');
  });

  it('troca 400 genérico do Nest (JSON malformado) por resposta sem a mensagem original', () => {
    const excecao = new BadRequestException('Unexpected token \'a\', "{cpf:11144477735" is not valid JSON');
    const saida = executar(excecao);
    expect(saida.status).toBe(400);
    expect(saida.corpo).toEqual({ erro: 'requisicao_invalida', mensagem: 'Requisição inválida.' });
  });

  it('mantém as respostas 400 próprias (com a chave erro)', () => {
    const propria = { erro: 'validacao', mensagem: 'Revise os campos informados.', campos: { cpf: 'CPF inválido.' } };
    expect(executar(new BadRequestException(propria)).corpo).toEqual(propria);
  });

  it('erro interno devolve mensagem genérica, sem detalhe do banco', () => {
    const erroBanco = Object.assign(new Error('duplicate key Key (cpf_hash)=(\\x1234)'), { code: '23505' });
    const saida = executar(erroBanco);
    expect(saida.status).toBe(500);
    expect(JSON.stringify(saida.corpo)).not.toContain('cpf_hash');
  });
});
