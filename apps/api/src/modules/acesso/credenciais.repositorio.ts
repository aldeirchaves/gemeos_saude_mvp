import { Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';

// Interface pública do módulo "acesso" para guardar a senha de um paciente.
// Só este módulo escreve no schema "acesso". Quem chama passa o cliente da transação
// já com o município definido (RLS), para o cadastro inteiro ser gravado junto ou nada.
@Injectable()
export class CredenciaisRepositorio {
  async registrar(
    cliente: PoolClient,
    dados: { pacienteId: string; municipioId: string; senhaHash: string },
  ): Promise<void> {
    await cliente.query(
      'INSERT INTO acesso.credencial (paciente_id, municipio_id, senha_hash) VALUES ($1, $2, $3)',
      [dados.pacienteId, dados.municipioId, dados.senhaHash],
    );
  }
}
