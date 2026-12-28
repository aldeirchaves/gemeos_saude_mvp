import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { AutocadastroService } from './autocadastro.service';

// Rotas públicas (ainda não existe login). CPF só trafega no corpo do POST, nunca na URL.
@Controller('pacientes/autocadastro')
export class AutocadastroController {
  constructor(private readonly servico: AutocadastroService) {}

  @Get('config')
  config() {
    return this.servico.configPublica();
  }

  @Post()
  @HttpCode(201)
  cadastrar(@Body() corpo: unknown) {
    return this.servico.cadastrar(corpo);
  }
}
