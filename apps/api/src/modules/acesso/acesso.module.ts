import { Module } from '@nestjs/common';
import { CredenciaisRepositorio } from './credenciais.repositorio';

// Módulo "acesso". Schema próprio no PostgreSQL ("acesso").
// Nesta etapa só guarda a credencial (hash da senha) criada no autocadastro.
// Login, sessão e perfis ainda não existem. Outros módulos usam apenas o que é exportado aqui.
@Module({
  providers: [CredenciaisRepositorio],
  exports: [CredenciaisRepositorio],
})
export class AcessoModule {}
