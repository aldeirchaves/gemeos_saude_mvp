import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';

// Filtro global de erros. Objetivo: nenhum corpo de requisição (que pode ter CPF ou senha)
// escapa em resposta ou log. Erros do parser de JSON trazem trecho do corpo na mensagem,
// e erros do banco trazem valores em "detail"; por isso a mensagem original nunca é repassada.
@Catch()
export class FiltroExcecoesSeguro implements ExceptionFilter {
  private readonly log = new Logger('Erro');

  catch(excecao: unknown, host: ArgumentsHost) {
    const resposta = host.switchToHttp().getResponse();

    if (excecao instanceof HttpException) {
      const corpo = excecao.getResponse();
      // O Nest converte erro de JSON malformado em um BadRequestException comum, com a mensagem
      // do parser (que, conforme a versão do Node, pode citar um trecho do corpo). Nossas próprias
      // respostas 400 sempre têm a chave "erro"; as que não têm viram a resposta genérica.
      const nossa = typeof corpo === 'object' && corpo !== null && 'erro' in corpo;
      if (excecao.getStatus() === 400 && !nossa) {
        resposta.status(400).json({ erro: 'requisicao_invalida', mensagem: 'Requisição inválida.' });
        return;
      }
      resposta.status(excecao.getStatus()).json(corpo);
      return;
    }

    const erro = excecao as { status?: unknown; type?: unknown; code?: unknown } | null;
    if (
      erro &&
      typeof erro.status === 'number' &&
      erro.status >= 400 &&
      erro.status < 500 &&
      typeof erro.type === 'string'
    ) {
      resposta.status(erro.status).json({ erro: 'requisicao_invalida', mensagem: 'Requisição inválida.' });
      return;
    }

    // Só o código do erro (ex.: 23505 do PostgreSQL) vai para o log, nunca mensagem ou detalhe.
    const codigo = typeof erro?.code === 'string' ? erro.code : 'desconhecido';
    this.log.error(`Erro interno não tratado (codigo=${codigo})`);
    resposta.status(500).json({ erro: 'erro_interno', mensagem: 'Erro interno. Tente novamente mais tarde.' });
  }
}
