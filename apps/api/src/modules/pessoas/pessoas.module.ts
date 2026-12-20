import { Module } from '@nestjs/common';
import { AcessoModule } from '../acesso/acesso.module';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { AutocadastroController } from './autocadastro/autocadastro.controller';
import {
  AutocadastroService,
  LER_CONFIG_AUTOCADASTRO,
  lerConfigPadrao,
} from './autocadastro/autocadastro.service';
import { PacientesRepositorio, PacientesRepositorioPg } from './autocadastro/pacientes.repositorio';
import { PerfilController } from './perfil/perfil.controller';
import { PerfilRepositorio, PerfilRepositorioPg } from './perfil/perfil.repositorio';
import { PerfilService } from './perfil/perfil.service';

// Módulo "pessoas". Schema próprio no PostgreSQL ("pessoas").
// Nesta etapa: autocadastro e perfil do paciente. Comunicação com outros módulos
// somente por interface pública ou eventos (outbox), nunca por tabelas alheias.
@Module({
  imports: [AcessoModule, AuditoriaModule],
  controllers: [AutocadastroController, PerfilController],
  providers: [
    AutocadastroService,
    PerfilService,
    { provide: PacientesRepositorio, useClass: PacientesRepositorioPg },
    { provide: PerfilRepositorio, useClass: PerfilRepositorioPg },
    { provide: LER_CONFIG_AUTOCADASTRO, useValue: lerConfigPadrao },
  ],
})
export class PessoasModule {}
