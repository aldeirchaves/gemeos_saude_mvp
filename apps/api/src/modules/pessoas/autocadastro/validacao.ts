import { cpfValido, normalizarCpf } from '../cpf';
import type { MunicipioPermitido } from './config';
import { TERMO_LGPD } from './termo';

// Validação manual (o projeto ainda não tem biblioteca de validação).
// Regra: nenhuma mensagem de erro repete o valor recebido, principalmente o CPF.

export interface DadosAutocadastro {
  nomeCompleto: string;
  cpf: string; // só dígitos
  dataNascimento: string; // AAAA-MM-DD
  municipioId: string;
  telefone: string | null; // só dígitos
  email: string | null;
  senha: string;
}

export type ResultadoValidacao =
  | { ok: true; dados: DadosAutocadastro }
  | { ok: false; campos: Record<string, string> };

const SENHA_MINIMA = 10;
const SENHA_MAXIMA = 128;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function texto(valor: unknown): string | null {
  return typeof valor === 'string' ? valor : null;
}

function dataValida(valor: string, agora: Date): boolean {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (!partes) return false;
  const [ano, mes, dia] = [Number(partes[1]), Number(partes[2]), Number(partes[3])];
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  const existe =
    data.getUTCFullYear() === ano && data.getUTCMonth() === mes - 1 && data.getUTCDate() === dia;
  return existe && ano >= 1900 && data.getTime() <= agora.getTime();
}

export function validarAutocadastro(
  corpo: unknown,
  municipios: MunicipioPermitido[],
  agora: Date = new Date(),
): ResultadoValidacao {
  const campos: Record<string, string> = {};
  const c = (corpo && typeof corpo === 'object' ? corpo : {}) as Record<string, unknown>;

  const nome = (texto(c.nomeCompleto) ?? '').trim().replace(/\s+/g, ' ');
  if (nome.length < 3 || nome.length > 200) campos.nomeCompleto = 'Informe seu nome completo.';

  const cpf = normalizarCpf(texto(c.cpf) ?? '');
  if (!cpfValido(cpf)) campos.cpf = 'CPF inválido. Confira os números digitados.';

  const nascimento = texto(c.dataNascimento) ?? '';
  if (!dataValida(nascimento, agora)) campos.dataNascimento = 'Informe uma data de nascimento válida.';

  const municipioId = (texto(c.municipioId) ?? '').toLowerCase();
  if (!municipios.some((m) => m.id === municipioId)) campos.municipioId = 'Selecione um município da lista.';

  const telefoneBruto = (texto(c.telefone) ?? '').trim();
  const emailBruto = (texto(c.email) ?? '').trim();
  const telefone = telefoneBruto ? telefoneBruto.replace(/\D/g, '') : null;
  const email = emailBruto ? emailBruto.toLowerCase() : null;
  if (telefone !== null && !/^\d{10,11}$/.test(telefone)) {
    campos.telefone = 'Informe o telefone com DDD, com 10 ou 11 números.';
  }
  if (email !== null && (email.length > 254 || !EMAIL.test(email))) {
    campos.email = 'Informe um e-mail válido.';
  }
  if (telefone === null && email === null) {
    campos.contato = 'Informe um telefone ou um e-mail para contato.';
  }

  const senha = texto(c.senha) ?? '';
  if (senha.length < SENHA_MINIMA || senha.length > SENHA_MAXIMA) {
    campos.senha = `A senha deve ter de ${SENHA_MINIMA} a ${SENHA_MAXIMA} caracteres.`;
  }

  // Só o valor booleano true vale como aceite (texto "true" ou ausência não valem).
  if (c.aceiteLgpd !== true) {
    campos.aceiteLgpd = 'Para se cadastrar, é necessário aceitar o termo de uso e privacidade.';
  } else if (c.termoVersao !== TERMO_LGPD.versao) {
    campos.termoVersao = 'A versão do termo mudou. Recarregue a página e leia o termo atual.';
  }

  if (Object.keys(campos).length > 0) return { ok: false, campos };
  return {
    ok: true,
    dados: { nomeCompleto: nome, cpf, dataNascimento: nascimento, municipioId, telefone, email, senha },
  };
}
