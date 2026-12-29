import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { IdentificadorPaciente, type SessaoPaciente } from '../../acesso/sessao-paciente';
import { ContatoObrigatorioError, PerfilRepositorio, type Perfil } from './perfil.repositorio';
import { validarEdicaoPerfil } from './validacao-perfil';

@Injectable()
export class PerfilService {
  constructor(
    private readonly identificador: IdentificadorPaciente,
    private readonly repositorio: PerfilRepositorio,
  ) {}

  private async sessao(): Promise<SessaoPaciente> {
    const sessao = await this.identificador.identificar();
    if (!sessao) {
      throw new UnauthorizedException({
        erro: 'nao_autenticado',
        mensagem: 'É necessário entrar na conta para acessar o perfil.',
      });
    }
    return sessao;
  }

  private naoEncontrado(): never {
    // Mesma resposta para "não existe" e "é de outro município": não confirma nada.
    throw new NotFoundException({ erro: 'nao_encontrado', mensagem: 'Perfil não encontrado.' });
  }

  async consultar() {
    const sessao = await this.sessao();
    const perfil = await this.repositorio.obter(sessao);
    if (!perfil) this.naoEncontrado();
    return { ...(perfil as Perfil), sessaoProvisoria: sessao.provisoria };
  }

  async editar(corpo: unknown) {
    const sessao = await this.sessao();
    const validacao = validarEdicaoPerfil(corpo);
    if (!validacao.ok) {
      throw new BadRequestException({
        erro: 'validacao',
        mensagem: 'Revise os campos informados.',
        campos: validacao.campos,
      });
    }
    let perfil: Perfil | null;
    try {
      perfil = await this.repositorio.atualizar(sessao, validacao.alteracoes);
    } catch (erro) {
      if (erro instanceof ContatoObrigatorioError) {
        throw new BadRequestException({
          erro: 'validacao',
          mensagem: 'Revise os campos informados.',
          campos: { contato: 'Mantenha pelo menos um contato: telefone ou e-mail.' },
        });
      }
      throw erro;
    }
    if (!perfil) this.naoEncontrado();
    return { ...(perfil as Perfil), sessaoProvisoria: sessao.provisoria };
  }
}
