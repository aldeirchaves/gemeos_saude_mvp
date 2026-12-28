import { Body, Controller, Header, HttpCode, Post, Req, Res } from '@nestjs/common';
import { AutenticacaoService } from './autenticacao.service';
import { AutenticacaoRepositorio } from './autenticacao.repositorio';
import { cookieSessao, lerToken, tokenCookie, validarOrigem, type RequisicaoAcesso } from './seguranca-http';

interface Resposta { setHeader(nome: string, valor: string): void }

@Controller('acesso')
export class AutenticacaoController {
  constructor(private readonly servico: AutenticacaoService, private readonly repositorio: AutenticacaoRepositorio) {}
  @Post('entrar')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async entrar(@Body() corpo: unknown, @Req() req: RequisicaoAcesso, @Res({ passthrough: true }) res: Resposta) {
    validarOrigem(req);
    const token = await this.servico.entrar(corpo, req.socket.remoteAddress ?? 'local');
    const anterior = lerToken(tokenCookie(req));
    if (anterior) await this.repositorio.sair(anterior.municipio, anterior.hash);
    res.setHeader('Set-Cookie', cookieSessao(token));
    return { mensagem: 'Acesso autorizado.' };
  }
  @Post('sair')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async sair(@Req() req: RequisicaoAcesso, @Res({ passthrough: true }) res: Resposta) {
    validarOrigem(req);
    const token = lerToken(tokenCookie(req));
    if (token) await this.repositorio.sair(token.municipio, token.hash);
    res.setHeader('Set-Cookie', cookieSessao('', true));
    return { mensagem: 'Sessão encerrada.' };
  }
  @Post('recuperar')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  recuperar(@Body() corpo: unknown, @Req() req: RequisicaoAcesso) {
    validarOrigem(req);
    return this.servico.recuperar(corpo, req.socket.remoteAddress ?? 'local');
  }
  @Post('redefinir')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  redefinir(@Body() corpo: unknown, @Req() req: RequisicaoAcesso) {
    validarOrigem(req);
    return this.servico.redefinir(corpo, req.socket.remoteAddress ?? 'local');
  }
}
