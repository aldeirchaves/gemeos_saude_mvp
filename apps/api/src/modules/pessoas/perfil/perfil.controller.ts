import { Body, Controller, Get, Patch } from '@nestjs/common';
import { PerfilService } from './perfil.service';

// O paciente é sempre o da sessão (IdentificadorPaciente). Não há id na URL: ninguém consulta
// nem edita o perfil de outra pessoa informando um identificador.
@Controller('pacientes/perfil')
export class PerfilController {
  constructor(private readonly servico: PerfilService) {}

  @Get()
  consultar() {
    return this.servico.consultar();
  }

  @Patch()
  editar(@Body() corpo: unknown) {
    return this.servico.editar(corpo);
  }
}
