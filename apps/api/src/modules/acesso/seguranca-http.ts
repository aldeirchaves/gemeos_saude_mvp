import { ForbiddenException, HttpException, ServiceUnavailableException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';

export const COOKIE_SESSAO = 'gemeos_sessao';
export interface RequisicaoAcesso {
  headers: Record<string, string | string[] | undefined>;
  method: string;
  socket: { remoteAddress?: string };
}
export function origemAcesso(): string {
  const origem = process.env.AUTH_ORIGEM ?? 'http://localhost:8080';
  const url = new URL(origem);
  if (url.origin !== origem || (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)))) {
    throw new ServiceUnavailableException('Configuração de acesso indisponível.');
  }
  return origem;
}
export function validarOrigem(req: RequisicaoAcesso): void {
  if (req.headers.origin !== origemAcesso() || req.headers['x-gemeos-client'] !== 'web') {
    throw new ForbiddenException('Origem da requisição inválida.');
  }
}
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
export const novoToken = () => randomBytes(32).toString('hex');
export function lerToken(valor: unknown): { municipio: string; hash: string } | null {
  if (typeof valor !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[0-9a-f]{64}$/.test(valor)) return null;
  const [municipio, token] = valor.split('.');
  return { municipio, hash: hashToken(token) };
}
export function tokenCookie(req: RequisicaoAcesso): string | undefined {
  const cookie = req.headers.cookie;
  return typeof cookie === 'string' ? cookie.split(';').map(p => p.trim()).find(p => p.startsWith(`${COOKIE_SESSAO}=`))?.slice(COOKIE_SESSAO.length + 1) : undefined;
}
export function cookieSessao(valor: string, apagar = false): string {
  return `${COOKIE_SESSAO}=${valor}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${apagar ? 0 : 28800}${origemAcesso().startsWith('https:') ? '; Secure' : ''}`;
}

// Limite local por processo. Sem CPF/IP em texto ou persistência de identificadores.
export class LimiteTentativas {
  private readonly entradas = new Map<string, { quantidade: number; ate: number }>();
  verificar(chave: string, maximo = 10, agora = Date.now()) {
    const hash = hashToken(chave);
    for (const [k, v] of this.entradas) if (v.ate <= agora) this.entradas.delete(k);
    const atual = this.entradas.get(hash) ?? { quantidade: 0, ate: agora + 15 * 60_000 };
    if (atual.quantidade >= maximo || (!this.entradas.has(hash) && this.entradas.size >= 5000)) {
      throw new HttpException('Muitas tentativas. Aguarde 15 minutos.', 429);
    }
    atual.quantidade++;
    this.entradas.set(hash, atual);
  }
}
