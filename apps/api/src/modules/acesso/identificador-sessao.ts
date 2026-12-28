import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { AutenticacaoRepositorio } from './autenticacao.repositorio';
import { IdentificadorPaciente } from './sessao-paciente';
import { lerToken, tokenCookie, validarOrigem, type RequisicaoAcesso } from './seguranca-http';

@Injectable({ scope: Scope.REQUEST })
export class IdentificadorSessao extends IdentificadorPaciente {
  constructor(@Inject(REQUEST) private readonly req: RequisicaoAcesso, private readonly repositorio: AutenticacaoRepositorio) { super(); }
  async identificar() {
    if (!['GET', 'HEAD'].includes(this.req.method)) validarOrigem(this.req);
    const token = lerToken(tokenCookie(this.req));
    if (!token) return null;
    // O município do cookie apenas seleciona a partição RLS. O token secreto comprova a sessão.
    return this.repositorio.sessao(token.municipio, token.hash);
  }
}
