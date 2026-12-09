import { Module } from '@nestjs/common';

// Módulo "rede": esqueleto. Schema próprio no PostgreSQL ("rede").
// Sem regra de negócio nesta etapa. Comunicação com outros módulos
// somente por interface pública ou eventos (outbox), nunca por tabelas alheias.
@Module({})
export class RedeModule {}
