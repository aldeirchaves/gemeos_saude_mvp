import { Injectable } from '@nestjs/common';
import { Pool, type PoolClient } from 'pg';
import type { SessaoPaciente } from './sessao-paciente';

@Injectable()
export class AutenticacaoRepositorio {
  private readonly pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 3000 });
  constructor() { this.pool.on('error', () => undefined); }
  private async transacao<T>(municipio: string, acao: (c: PoolClient) => Promise<T>): Promise<T> {
    const c = await this.pool.connect();
    try {
      await c.query('BEGIN');
      await c.query("SELECT set_config('app.municipio_id', $1, true)", [municipio]);
      const resultado = await acao(c);
      await c.query('COMMIT');
      return resultado;
    } catch (erro) { await c.query('ROLLBACK'); throw erro; }
    finally { c.release(); }
  }
  senha(municipio: string, paciente: string): Promise<string | null> {
    return this.transacao(municipio, async c => {
      const r = await c.query('SELECT senha_hash FROM acesso.credencial WHERE paciente_id=$1 AND municipio_id=$2', [paciente, municipio]);
      return r.rows[0]?.senha_hash ?? null;
    });
  }
  criarSessao(municipio: string, paciente: string, senhaHash: string, tokenHash: string): Promise<boolean> {
    return this.transacao(municipio, async c => {
      // Mesmo lock da troca de senha: impede login com senha antiga durante uma redefinição.
      const r = await c.query('SELECT senha_hash FROM acesso.credencial WHERE paciente_id=$1 AND municipio_id=$2 FOR UPDATE', [paciente, municipio]);
      if (r.rows[0]?.senha_hash !== senhaHash) return false;
      await c.query('DELETE FROM acesso.sessao WHERE municipio_id=$1 AND expira_em <= now()', [municipio]);
      await c.query("INSERT INTO acesso.sessao VALUES ($1,$2,$3,now()+interval '8 hours')", [tokenHash, paciente, municipio]);
      return true;
    });
  }
  sessao(municipio: string, tokenHash: string): Promise<SessaoPaciente | null> {
    return this.transacao(municipio, async c => {
      const r = await c.query('SELECT paciente_id FROM acesso.sessao WHERE municipio_id=$1 AND token_hash=$2 AND expira_em > now()', [municipio, tokenHash]);
      return r.rows[0] ? { pacienteId: r.rows[0].paciente_id, municipioId: municipio, provisoria: false } : null;
    });
  }
  sair(municipio: string, tokenHash: string) {
    return this.transacao(municipio, async c => { await c.query('DELETE FROM acesso.sessao WHERE municipio_id=$1 AND token_hash=$2', [municipio, tokenHash]); });
  }
  recuperar(municipio: string, paciente: string, tokenHash: string) {
    return this.transacao(municipio, async c => {
      await c.query('SELECT id FROM acesso.credencial WHERE paciente_id=$1 AND municipio_id=$2 FOR UPDATE', [paciente, municipio]);
      await c.query('DELETE FROM acesso.recuperacao WHERE municipio_id=$1 AND expira_em <= now()', [municipio]);
      await c.query(`INSERT INTO acesso.recuperacao VALUES ($1,$2,$3,now()+interval '15 minutes')
        ON CONFLICT (paciente_id) DO UPDATE SET token_hash=EXCLUDED.token_hash, expira_em=EXCLUDED.expira_em`, [tokenHash, paciente, municipio]);
    });
  }
  redefinir(municipio: string, tokenHash: string, senhaHash: string): Promise<boolean> {
    return this.transacao(municipio, async c => {
      const r = await c.query('SELECT paciente_id FROM acesso.recuperacao WHERE municipio_id=$1 AND token_hash=$2 AND expira_em > now()', [municipio, tokenHash]);
      if (!r.rows[0]) return false;
      const paciente = r.rows[0].paciente_id;
      await c.query('SELECT id FROM acesso.credencial WHERE paciente_id=$1 AND municipio_id=$2 FOR UPDATE', [paciente, municipio]);
      const consumido = await c.query('DELETE FROM acesso.recuperacao WHERE municipio_id=$1 AND token_hash=$2 AND expira_em > now() RETURNING paciente_id', [municipio, tokenHash]);
      if (!consumido.rowCount) return false;
      await c.query('UPDATE acesso.credencial SET senha_hash=$1 WHERE paciente_id=$2 AND municipio_id=$3', [senhaHash, paciente, municipio]);
      await c.query('DELETE FROM acesso.sessao WHERE paciente_id=$1 AND municipio_id=$2', [paciente, municipio]);
      return true;
    });
  }
  async onModuleDestroy() { await this.pool.end(); }
}
