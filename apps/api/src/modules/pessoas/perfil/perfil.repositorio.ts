import { Injectable } from '@nestjs/common';
import { Pool, type PoolClient } from 'pg';
import { AuditoriaRepositorio } from '../../auditoria/auditoria.repositorio';
import type { SessaoPaciente } from '../../acesso/sessao-paciente';
import type { AlteracoesPerfil } from './validacao-perfil';

export interface Perfil {
  nomeCompleto: string;
  dataNascimento: string; // AAAA-MM-DD, somente leitura
  telefone: string | null;
  email: string | null;
}

// Depois da alteração o paciente precisa continuar com telefone ou e-mail.
export class ContatoObrigatorioError extends Error {
  constructor() {
    super('contato obrigatorio');
  }
}

export abstract class PerfilRepositorio {
  // Devolve null se o paciente não existe NO MUNICÍPIO DA SESSÃO. Audita a leitura (ou a negativa).
  abstract obter(sessao: SessaoPaciente): Promise<Perfil | null>;
  abstract atualizar(sessao: SessaoPaciente, alteracoes: AlteracoesPerfil): Promise<Perfil | null>;
}

const COLUNAS: Record<keyof AlteracoesPerfil, string> = {
  nomeCompleto: 'nome_completo',
  telefone: 'telefone',
  email: 'email',
};

const SELECIONAR = `nome_completo AS "nomeCompleto", to_char(data_nascimento, 'YYYY-MM-DD') AS "dataNascimento", telefone, email`;

@Injectable()
export class PerfilRepositorioPg extends PerfilRepositorio {
  private readonly pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    connectionTimeoutMillis: 3000,
  });

  constructor(private readonly auditoria: AuditoriaRepositorio) {
    super();
    this.pool.on('error', () => undefined);
  }

  // Toda operação roda em uma transação: define o município da sessão (RLS), faz a consulta com o
  // município TAMBÉM no WHERE (vale mesmo se a RLS estiver sem efeito, como no usuário superusuário
  // de desenvolvimento) e grava a auditoria na mesma transação.
  private async emTransacao<T>(sessao: SessaoPaciente, trabalho: (c: PoolClient) => Promise<T>): Promise<T> {
    const cliente = await this.pool.connect();
    try {
      await cliente.query('BEGIN');
      await cliente.query("SELECT set_config('app.municipio_id', $1, true)", [sessao.municipioId]);
      const resultado = await trabalho(cliente);
      await cliente.query('COMMIT');
      return resultado;
    } catch (erro) {
      await cliente.query('ROLLBACK').catch(() => undefined);
      throw erro;
    } finally {
      cliente.release();
    }
  }

  async obter(sessao: SessaoPaciente): Promise<Perfil | null> {
    return this.emTransacao(sessao, async (c) => {
      const r = await c.query<Perfil>(
        `SELECT ${SELECIONAR} FROM pessoas.paciente WHERE id = $1 AND municipio_id = $2`,
        [sessao.pacienteId, sessao.municipioId],
      );
      await this.auditoria.registrar(c, {
        municipioId: sessao.municipioId,
        atorId: sessao.pacienteId,
        pacienteId: sessao.pacienteId,
        acao: 'leitura',
        resultado: r.rows.length ? 'permitido' : 'negado',
      });
      return r.rows[0] ?? null;
    });
  }

  async atualizar(sessao: SessaoPaciente, alteracoes: AlteracoesPerfil): Promise<Perfil | null> {
    // Nomes de coluna vêm só do mapa fixo acima; valores sempre por parâmetro.
    const chaves = (Object.keys(alteracoes) as (keyof AlteracoesPerfil)[]).filter((k) => k in COLUNAS);
    const sets = chaves.map((k, i) => `${COLUNAS[k]} = $${i + 3}`).join(', ');
    const valores = chaves.map((k) => alteracoes[k]);
    return this.emTransacao(sessao, async (c) => {
      const r = await c.query<Perfil>(
        `UPDATE pessoas.paciente SET ${sets} WHERE id = $1 AND municipio_id = $2 RETURNING ${SELECIONAR}`,
        [sessao.pacienteId, sessao.municipioId, ...valores],
      );
      if (r.rows[0] && r.rows[0].telefone === null && r.rows[0].email === null) {
        throw new ContatoObrigatorioError(); // desfaz a transação inteira
      }
      await this.auditoria.registrar(c, {
        municipioId: sessao.municipioId,
        atorId: sessao.pacienteId,
        pacienteId: sessao.pacienteId,
        acao: 'alteracao',
        resultado: r.rows.length ? 'permitido' : 'negado',
      });
      return r.rows[0] ?? null;
    });
  }
}
