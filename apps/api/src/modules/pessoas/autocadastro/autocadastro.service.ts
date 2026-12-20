import { BadRequestException, Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { gerarHashSenha } from '../../acesso/senha';
import { carregarConfig, type ConfigAutocadastro } from './config';
import { CpfJaCadastradoError, PacientesRepositorio } from './pacientes.repositorio';
import { cifrarCpf, hashCpf } from './protecao-cpf';
import { TERMO_LGPD } from './termo';
import { validarAutocadastro } from './validacao';

export const LER_CONFIG_AUTOCADASTRO = 'LER_CONFIG_AUTOCADASTRO';
export const lerConfigPadrao = (): ConfigAutocadastro | null => carregarConfig();

const MENSAGEM_GENERICA = 'Não foi possível concluir o cadastro com os dados informados.';

@Injectable()
export class AutocadastroService {
  constructor(
    private readonly repositorio: PacientesRepositorio,
    @Inject(LER_CONFIG_AUTOCADASTRO) private readonly lerConfig: () => ConfigAutocadastro | null,
  ) {}

  private config(): ConfigAutocadastro {
    const config = this.lerConfig();
    if (!config) {
      throw new ServiceUnavailableException({
        erro: 'indisponivel',
        mensagem: 'O cadastro está temporariamente indisponível.',
      });
    }
    return config;
  }

  // O que a tela precisa para montar o formulário (sem dado de pessoa).
  configPublica() {
    const { municipios } = this.config();
    return { municipios, termo: { ...TERMO_LGPD } };
  }

  async cadastrar(corpo: unknown): Promise<{ mensagem: string }> {
    const config = this.config();
    const resultado = validarAutocadastro(corpo, config.municipios);
    if (!resultado.ok) {
      throw new BadRequestException({
        erro: 'validacao',
        mensagem: 'Revise os campos informados.',
        campos: resultado.campos,
      });
    }
    const d = resultado.dados;

    // O hash da senha é feito antes de tocar no banco, para a resposta de "CPF já existe"
    // demorar parecido com a de sucesso (reduz a diferença de tempo observável).
    const senhaHash = await gerarHashSenha(d.senha);

    try {
      await this.repositorio.criarAutocadastro({
        municipioId: d.municipioId,
        nomeCompleto: d.nomeCompleto,
        dataNascimento: d.dataNascimento,
        telefone: d.telefone,
        email: d.email,
        cpfCifrado: cifrarCpf(d.cpf, config.chaveCriptografia),
        cpfHash: hashCpf(d.cpf, config.chaveHmac),
        cpfChaveVersao: config.chaveVersao,
        senhaHash,
        termoVersao: TERMO_LGPD.versao,
        finalidade: TERMO_LGPD.finalidade,
      });
    } catch (erro) {
      if (erro instanceof CpfJaCadastradoError) {
        // Resposta genérica: não confirma que o CPF existe nem diz em qual município.
        throw new BadRequestException({ erro: 'cadastro_nao_concluido', mensagem: MENSAGEM_GENERICA });
      }
      throw erro;
    }
    return { mensagem: 'Cadastro realizado com sucesso.' };
  }
}
