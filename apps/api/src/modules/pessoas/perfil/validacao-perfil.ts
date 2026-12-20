import { validarEmail, validarNome, validarTelefone } from '../campos';

// Edição de perfil: só nome, telefone e e-mail podem mudar nesta etapa.
// DECISÃO (registrada em docs/banco/perfil-paciente.md): pedido que traga CPF, data de nascimento,
// município ou qualquer outro campo é RECUSADO por inteiro (nada é alterado), em vez de ignorado,
// para o erro ficar visível a quem chama. A mensagem nunca repete o valor recebido.

export interface AlteracoesPerfil {
  nomeCompleto?: string;
  telefone?: string | null;
  email?: string | null;
}

export type ResultadoValidacaoPerfil =
  | { ok: true; alteracoes: AlteracoesPerfil }
  | { ok: false; campos: Record<string, string> };

const NAO_EDITAVEIS = ['cpf', 'dataNascimento', 'municipioId', 'senha', 'id', 'pacienteId', 'sexo'];
const EDITAVEIS = ['nomeCompleto', 'telefone', 'email'];

export function validarEdicaoPerfil(corpo: unknown): ResultadoValidacaoPerfil {
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    return { ok: false, campos: { corpo: 'Envie os campos que deseja alterar.' } };
  }
  const c = corpo as Record<string, unknown>;
  const campos: Record<string, string> = {};

  for (const chave of Object.keys(c)) {
    if (EDITAVEIS.includes(chave)) continue;
    if (NAO_EDITAVEIS.includes(chave)) campos[chave] = 'Este dado não pode ser alterado nesta etapa.';
    else campos.corpo = 'O pedido contém campos que não podem ser enviados.';
  }

  const alteracoes: AlteracoesPerfil = {};
  if ('nomeCompleto' in c) {
    const r = validarNome(c.nomeCompleto);
    if (r.ok) alteracoes.nomeCompleto = r.valor;
    else campos.nomeCompleto = r.erro;
  }
  if ('telefone' in c) {
    const r = validarTelefone(c.telefone);
    if (r.ok) alteracoes.telefone = r.valor;
    else campos.telefone = r.erro;
  }
  if ('email' in c) {
    const r = validarEmail(c.email);
    if (r.ok) alteracoes.email = r.valor;
    else campos.email = r.erro;
  }

  if (Object.keys(campos).length === 0 && Object.keys(alteracoes).length === 0) {
    campos.corpo = 'Informe ao menos um campo para alterar: nome, telefone ou e-mail.';
  }
  if (Object.keys(campos).length > 0) return { ok: false, campos };
  return { ok: true, alteracoes };
}
