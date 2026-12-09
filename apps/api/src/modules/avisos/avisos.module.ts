import { Module } from '@nestjs/common';

// Módulo "avisos": esqueleto. Schema próprio no PostgreSQL ("avisos").
// Sem regra de negócio nesta etapa. Comunicação com outros módulos
// somente por interface pública ou eventos (outbox), nunca por tabelas alheias.
@Module({})
export class AvisosModule {}
