import { Body, Controller, Get, Header, Patch } from '@nestjs/common';
import { PerfilService } from './perfil.service';

// O paciente é sempre o da sessão (IdentificadorPaciente). Não há id na URL: ninguém consulta
// nem edita o perfil de outra pessoa informando um identificador.
@Controller('pacientes/perfil')
export class PerfilController {
  constructor(private readonly servico: PerfilService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  consultar() {
    return this.servico.consultar();
  }

  @Patch()
  @Header('Cache-Control', 'no-store')
  editar(@Body() corpo: unknown) {
    return this.servico.editar(corpo);
  }
}
