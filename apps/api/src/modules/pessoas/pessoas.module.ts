import { Module } from '@nestjs/common';
import { AcessoModule } from '../acesso/acesso.module';
import { AutocadastroController } from './autocadastro/autocadastro.controller';
import {
  AutocadastroService,
  LER_CONFIG_AUTOCADASTRO,
  lerConfigPadrao,
} from './autocadastro/autocadastro.service';
import { PacientesRepositorio, PacientesRepositorioPg } from './autocadastro/pacientes.repositorio';

// Módulo "pessoas". Schema próprio no PostgreSQL ("pessoas").
// Nesta etapa: autocadastro de paciente. Comunicação com outros módulos
// somente por interface pública ou eventos (outbox), nunca por tabelas alheias.
@Module({
  imports: [AcessoModule],
  controllers: [AutocadastroController],
  providers: [
    AutocadastroService,
    { provide: PacientesRepositorio, useClass: PacientesRepositorioPg },
    { provide: LER_CONFIG_AUTOCADASTRO, useValue: lerConfigPadrao },
  ],
})
export class PessoasModule {}
