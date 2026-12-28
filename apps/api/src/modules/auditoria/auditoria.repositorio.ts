import { Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';

export interface RegistroAcesso {
  municipioId: string;
  atorId: string; // UUID de quem acessou
  pacienteId: string; // UUID do paciente acessado
  acao: 'leitura' | 'criacao' | 'alteracao' | 'emergencia';
  resultado: 'permitido' | 'negado';
  finalidade?: string | null;
}

// Interface pública do módulo "auditoria". Só inclui linhas (a tabela bloqueia UPDATE e DELETE).
// O registro tem apenas UUIDs, ação e resultado: nunca CPF, nome, telefone ou e-mail.
// Quem chama passa o cliente da transação, para a auditoria ser gravada junto do acesso.
@Injectable()
export class AuditoriaRepositorio {
  async registrar(cliente: PoolClient, r: RegistroAcesso): Promise<void> {
    await cliente.query(
      `INSERT INTO auditoria.acesso_dado (municipio_id, ator_id, paciente_id, acao, resultado, finalidade)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [r.municipioId, r.atorId, r.pacienteId, r.acao, r.resultado, r.finalidade ?? null],
    );
  }
}
