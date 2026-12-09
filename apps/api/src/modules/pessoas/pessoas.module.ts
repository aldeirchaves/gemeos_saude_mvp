import { Module } from '@nestjs/common';

// Módulo "pessoas": esqueleto. Schema próprio no PostgreSQL ("pessoas").
// Sem regra de negócio nesta etapa. Comunicação com outros módulos
// somente por interface pública ou eventos (outbox), nunca por tabelas alheias.
@Module({})
export class PessoasModule {}
