import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';

// Proteção do CPF, conforme docs/banco/proposta-tabela-paciente.md (seção 2.1).
// RASCUNHO: o método (AES-256-GCM + HMAC-SHA-256) aguarda aprovação da equipe.
// As chaves vêm só de variável de ambiente, e são duas, uma para cada função.

// Formato guardado: iv (12 bytes) + tag de autenticação (16) + texto cifrado.
export function cifrarCpf(cpf: string, chave: Buffer): Buffer {
  const iv = randomBytes(12);
  const cifra = createCipheriv('aes-256-gcm', chave, iv);
  const cifrado = Buffer.concat([cifra.update(cpf, 'utf8'), cifra.final()]);
  return Buffer.concat([iv, cifra.getAuthTag(), cifrado]);
}

export function decifrarCpf(guardado: Buffer, chave: Buffer): string {
  const decifra = createDecipheriv('aes-256-gcm', chave, guardado.subarray(0, 12));
  decifra.setAuthTag(guardado.subarray(12, 28));
  return Buffer.concat([decifra.update(guardado.subarray(28)), decifra.final()]).toString('utf8');
}

// Mesmo CPF e mesma chave dão sempre o mesmo resultado (32 bytes): serve para busca e unicidade.
export function hashCpf(cpf: string, chaveHmac: Buffer): Buffer {
  return createHmac('sha256', chaveHmac).update(cpf).digest();
}
