// Validação dos campos de nome e contato, compartilhada pelo autocadastro e pela edição de perfil.
// Regra: nenhuma mensagem de erro repete o valor recebido.

export type ResultadoCampo<T> = { ok: true; valor: T } | { ok: false; erro: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarNome(valor: unknown): ResultadoCampo<string> {
  const nome = (typeof valor === 'string' ? valor : '').trim().replace(/\s+/g, ' ');
  if (nome.length < 3 || nome.length > 200) return { ok: false, erro: 'Informe seu nome completo.' };
  return { ok: true, valor: nome };
}

// Vazio, nulo ou ausente viram null (sem telefone). Guarda só os dígitos.
export function validarTelefone(valor: unknown): ResultadoCampo<string | null> {
  if (valor === undefined || valor === null) return { ok: true, valor: null };
  if (typeof valor !== 'string') return { ok: false, erro: 'Informe o telefone com DDD, com 10 ou 11 números.' };
  const bruto = valor.trim();
  if (!bruto) return { ok: true, valor: null };
  const digitos = bruto.replace(/\D/g, '');
  if (!/^\d{10,11}$/.test(digitos)) {
    return { ok: false, erro: 'Informe o telefone com DDD, com 10 ou 11 números.' };
  }
  return { ok: true, valor: digitos };
}

export function validarEmail(valor: unknown): ResultadoCampo<string | null> {
  if (valor === undefined || valor === null) return { ok: true, valor: null };
  if (typeof valor !== 'string') return { ok: false, erro: 'Informe um e-mail válido.' };
  const bruto = valor.trim().toLowerCase();
  if (!bruto) return { ok: true, valor: null };
  if (bruto.length > 254 || !EMAIL.test(bruto)) return { ok: false, erro: 'Informe um e-mail válido.' };
  return { ok: true, valor: bruto };
}
