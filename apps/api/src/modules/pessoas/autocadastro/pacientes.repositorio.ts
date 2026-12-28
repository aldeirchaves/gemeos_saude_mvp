import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { CredenciaisRepositorio } from '../../acesso/credenciais.repositorio';

export interface NovoPaciente {
  municipioId: string;
  nomeCompleto: string;
  dataNascimento: string;
  telefone: string | null;
  email: string | null;
  cpfCifrado: Buffer;
  cpfHash: Buffer;
  cpfChaveVersao: number;
  senhaHash: string;
  termoVersao: string;
  finalidade: string;
}

export class CpfJaCadastradoError extends Error {
  constructor() {
    super('cpf ja cadastrado'); // sem CPF, hash ou município na mensagem
  }
}

// Classe abstrata usada como "contrato" de injeção: os testes trocam pela versão em memória.
export abstract class PacientesRepositorio {
  abstract criarAutocadastro(dados: NovoPaciente): Promise<void>;
}

@Injectable()
export class PacientesRepositorioPg extends PacientesRepositorio {
  private readonly pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    connectionTimeoutMillis: 3000,
  });

  constructor(private readonly credenciais: CredenciaisRepositorio) {
    super();
    // Evita derrubar o processo por erro em conexão ociosa, sem registrar detalhes.
    this.pool.on('error', () => undefined);
  }

  // Tudo em uma transação. O município da sessão é definido antes de qualquer comando, para a
  // RLS (V002/V003) valer em todas as gravações. Sem consulta prévia de CPF: a unicidade vem do
  // índice do banco, então o resultado não depende de linhas que a RLS esconde.
  async criarAutocadastro(d: NovoPaciente): Promise<void> {
    const cliente = await this.pool.connect();
    try {
      await cliente.query('BEGIN');
      await cliente.query("SELECT set_config('app.municipio_id', $1, true)", [d.municipioId]);
      const paciente = await cliente.query<{ id: string }>(
        `INSERT INTO pessoas.paciente
           (municipio_id, nome_completo, data_nascimento, sexo, telefone, email,
            cpf_cifrado, cpf_hash, cpf_chave_versao)
         VALUES ($1, $2, $3, 'nao_informado', $4, $5, $6, $7, $8)
         RETURNING id`,
        [d.municipioId, d.nomeCompleto, d.dataNascimento, d.telefone, d.email, d.cpfCifrado, d.cpfHash, d.cpfChaveVersao],
      );
      const pacienteId = paciente.rows[0].id;
      await this.credenciais.registrar(cliente, {
        pacienteId,
        municipioId: d.municipioId,
        senhaHash: d.senhaHash,
      });
      await cliente.query(
        `INSERT INTO pessoas.consentimento_lgpd (paciente_id, municipio_id, acao, termo_versao, finalidade)
         VALUES ($1, $2, 'aceite', $3, $4)`,
        [pacienteId, d.municipioId, d.termoVersao, d.finalidade],
      );
      await cliente.query('COMMIT');
    } catch (erro) {
      await cliente.query('ROLLBACK').catch(() => undefined);
      const e = erro as { code?: string; constraint?: string };
      if (e.code === '23505' && e.constraint === 'paciente_cpf_hash_uk') {
        throw new CpfJaCadastradoError();
      }
      throw erro;
    } finally {
      cliente.release();
    }
  }
}
