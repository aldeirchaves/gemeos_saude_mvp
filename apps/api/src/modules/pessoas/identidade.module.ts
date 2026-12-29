import { Injectable, Module } from '@nestjs/common';
import { Pool } from 'pg';

// Interface pública de pessoas: acesso não consulta tabelas deste módulo.
@Injectable()
export class IdentidadesPacientes {
  private readonly pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 3000 });
  constructor() { this.pool.on('error', () => undefined); }
  async buscar(municipioId: string, cpfHash: Buffer): Promise<{ id: string; email: string | null } | null> {
    const cliente = await this.pool.connect();
    try {
      await cliente.query('BEGIN');
      await cliente.query("SELECT set_config('app.municipio_id', $1, true)", [municipioId]);
      const resultado = await cliente.query<{ id: string; email: string | null }>(
        'SELECT id, email FROM pessoas.paciente WHERE municipio_id = $1 AND cpf_hash = $2', [municipioId, cpfHash]);
      await cliente.query('COMMIT');
      return resultado.rows[0] ?? null;
    } catch (erro) { await cliente.query('ROLLBACK'); throw erro; }
    finally { cliente.release(); }
  }
  async onModuleDestroy() { await this.pool.end(); }
}

@Module({ providers: [IdentidadesPacientes], exports: [IdentidadesPacientes] })
export class IdentidadeModule {}
