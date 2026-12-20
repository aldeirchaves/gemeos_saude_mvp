import { Module } from '@nestjs/common';
import { AuditoriaRepositorio } from './auditoria.repositorio';

// Módulo "auditoria". Schema próprio no PostgreSQL ("auditoria").
// Nesta etapa expõe só o registro de acesso a dado de paciente (somente inclusão).
// Comunicação com outros módulos somente por interface pública ou eventos (outbox).
@Module({
  providers: [AuditoriaRepositorio],
  exports: [AuditoriaRepositorio],
})
export class AuditoriaModule {}
