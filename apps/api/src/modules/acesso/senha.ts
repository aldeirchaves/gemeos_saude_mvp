import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

// Hash de senha com scrypt, do próprio Node (nenhuma dependência nova).
// Parâmetros no mínimo recomendado pela OWASP para scrypt: N=2^15, r=8, p=3.
// O formato guardado carrega os parâmetros, então dá para aumentá-los no futuro.
const N = 32768;
const R = 8;
const P = 3;
const TAMANHO = 64;
const MEMORIA_MAXIMA = 64 * 1024 * 1024;

function derivar(senha: string, sal: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  return new Promise((resolver, rejeitar) => {
    scrypt(
      senha.normalize('NFKC'),
      sal,
      TAMANHO,
      { N: n, r, p, maxmem: MEMORIA_MAXIMA },
      (erro, chave) => (erro ? rejeitar(erro) : resolver(chave)),
    );
  });
}

export async function gerarHashSenha(senha: string): Promise<string> {
  const sal = randomBytes(16);
  const chave = await derivar(senha, sal, N, R, P);
  return ['scrypt', N, R, P, sal.toString('base64'), chave.toString('base64')].join('$');
}

export async function verificarSenha(senha: string, armazenado: string): Promise<boolean> {
  const [alg, n, r, p, sal, chave] = armazenado.split('$');
  if (alg !== 'scrypt' || !sal || !chave) return false;
  const esperado = Buffer.from(chave, 'base64');
  const obtido = await derivar(senha, Buffer.from(sal, 'base64'), Number(n), Number(r), Number(p));
  return esperado.length === obtido.length && timingSafeEqual(esperado, obtido);
}
