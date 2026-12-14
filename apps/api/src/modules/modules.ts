import { AcessoModule } from './acesso/acesso.module';
import { AgendaModule } from './agenda/agenda.module';
import { AuditoriaModule } from './auditoria/auditoria.module';
import { AvisosModule } from './avisos/avisos.module';
import { ClinicoModule } from './clinico/clinico.module';
import { IndicadoresModule } from './indicadores/indicadores.module';
import { PessoasModule } from './pessoas/pessoas.module';
import { RedeModule } from './rede/rede.module';

export const MODULOS_DE_NEGOCIO = [
  AcessoModule,
  PessoasModule,
  RedeModule,
  AgendaModule,
  ClinicoModule,
  AvisosModule,
  AuditoriaModule,
  IndicadoresModule,
];
