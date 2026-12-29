import { Module } from '@nestjs/common';
import { CredenciaisRepositorio } from './credenciais.repositorio';
import { IdentificadorPaciente } from './sessao-paciente';
import { IdentificadorSessao } from './identificador-sessao';
import { IdentidadeModule } from '../pessoas/identidade.module';
import { AutenticacaoController } from './autenticacao.controller';
import { AutenticacaoService } from './autenticacao.service';
import { AutenticacaoRepositorio } from './autenticacao.repositorio';
import { EntregaRecuperacao } from './entrega-recuperacao';

// Módulo "acesso". Schema próprio no PostgreSQL ("acesso").
// Credenciais, login e sessão de paciente. Outros módulos usam a identidade validada
// pela interface IdentificadorPaciente, sem consultar tabelas do schema acesso.
@Module({
  imports: [IdentidadeModule],
  controllers: [AutenticacaoController],
  providers: [
    CredenciaisRepositorio,
    AutenticacaoService, AutenticacaoRepositorio, EntregaRecuperacao,
    { provide: IdentificadorPaciente, useClass: IdentificadorSessao },
  ],
  exports: [CredenciaisRepositorio, IdentificadorPaciente],
})
export class AcessoModule {}
