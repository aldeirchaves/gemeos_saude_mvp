import { Module } from '@nestjs/common';
import { CredenciaisRepositorio } from './credenciais.repositorio';
import { IdentificadorPaciente, IdentificadorPacienteDev } from './sessao-paciente';

// Módulo "acesso". Schema próprio no PostgreSQL ("acesso").
// Nesta etapa guarda a credencial (hash da senha) criada no autocadastro e define quem é o paciente
// da requisição (IdentificadorPaciente). Login, sessão e perfis ainda não existem; hoje só há a
// identificação PROVISÓRIA de desenvolvimento. Outros módulos usam apenas o que é exportado aqui.
@Module({
  providers: [
    CredenciaisRepositorio,
    { provide: IdentificadorPaciente, useClass: IdentificadorPacienteDev },
  ],
  exports: [CredenciaisRepositorio, IdentificadorPaciente],
})
export class AcessoModule {}
