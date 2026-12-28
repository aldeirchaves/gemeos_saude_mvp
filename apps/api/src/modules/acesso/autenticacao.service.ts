import { BadRequestException, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { IdentidadesPacientes } from '../pessoas/identidade.module';
import { carregarConfig } from '../pessoas/autocadastro/config';
import { hashCpf } from '../pessoas/autocadastro/protecao-cpf';
import { cpfValido, normalizarCpf } from '../pessoas/cpf';
import { gerarHashSenha, verificarSenha } from './senha';
import { AutenticacaoRepositorio } from './autenticacao.repositorio';
import { EntregaRecuperacao } from './entrega-recuperacao';
import { hashToken, lerToken, LimiteTentativas, novoToken } from './seguranca-http';

@Injectable()
export class AutenticacaoService {
  private readonly limite = new LimiteTentativas();
  private senhaFalsa?: Promise<string>;
  constructor(
    private readonly identidades: IdentidadesPacientes,
    private readonly repositorio: AutenticacaoRepositorio,
    private readonly entrega: EntregaRecuperacao,
  ) {}
  private dados(corpo: unknown): Record<string, unknown> {
    if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) throw new BadRequestException({ erro: 'validacao', mensagem: 'Dados inválidos.' });
    return corpo as Record<string, unknown>;
  }
  private senha(valor: unknown): string {
    if (typeof valor !== 'string' || valor.length < 10 || valor.length > 128) throw new BadRequestException({ erro: 'validacao', mensagem: 'A senha deve ter de 10 a 128 caracteres.' });
    return valor;
  }
  private async identidade(d: Record<string, unknown>, ip: string) {
    this.limite.verificar(`ip:${ip}`, 30);
    const config = carregarConfig();
    if (!config) throw new ServiceUnavailableException('Acesso indisponível.');
    const cpf = typeof d.cpf === 'string' && d.cpf.length <= 20 ? normalizarCpf(d.cpf) : '';
    const municipio = typeof d.municipioId === 'string' ? d.municipioId.toLowerCase() : '';
    if (!cpfValido(cpf) || !config.municipios.some(m => m.id === municipio)) throw new BadRequestException({ erro: 'validacao', mensagem: 'Revise CPF e município.' });
    this.limite.verificar(`conta:${municipio}:${cpf}`, 10);
    const paciente = await this.identidades.buscar(municipio, hashCpf(cpf, config.chaveHmac));
    return { municipio, paciente };
  }
  async entrar(corpo: unknown, ip: string) {
    const d = this.dados(corpo);
    const { municipio, paciente } = await this.identidade(d, ip);
    const senha = typeof d.senha === 'string' && d.senha.length <= 128 ? d.senha : '';
    const armazenada = paciente ? await this.repositorio.senha(municipio, paciente.id) : null;
    // Executa a mesma derivação para contas inexistentes.
    this.senhaFalsa ??= gerarHashSenha(novoToken());
    const correta = await verificarSenha(senha, armazenada ?? await this.senhaFalsa);
    if (!correta || !paciente || !armazenada) throw new UnauthorizedException('CPF ou senha inválidos.');
    const token = novoToken();
    if (!await this.repositorio.criarSessao(municipio, paciente.id, armazenada, hashToken(token))) throw new UnauthorizedException('CPF ou senha inválidos.');
    return `${municipio}.${token}`;
  }
  async recuperar(corpo: unknown, ip: string) {
    this.entrega.verificarDisponibilidade();
    const { municipio, paciente } = await this.identidade(this.dados(corpo), ip);
    if (paciente?.email) {
      const token = novoToken();
      await this.repositorio.recuperar(municipio, paciente.id, hashToken(token));
      await this.entrega.enviar(paciente.email, `${municipio}.${token}`);
    }
    return { mensagem: 'Se houver uma conta com e-mail cadastrado, a recuperação será encaminhada. No ambiente local, consulte a caixa de saída de desenvolvimento.' };
  }
  async redefinir(corpo: unknown, ip: string) {
    this.entrega.verificarDisponibilidade();
    this.limite.verificar(`reset:${ip}`, 10);
    const d = this.dados(corpo);
    const senha = this.senha(d.senha);
    const token = lerToken(d.codigo);
    if (!token || !carregarConfig()?.municipios.some(m => m.id === token.municipio)) throw new BadRequestException({ erro: 'codigo_invalido', mensagem: 'Código inválido ou expirado.' });
    if (!await this.repositorio.redefinir(token.municipio, token.hash, await gerarHashSenha(senha))) throw new BadRequestException({ erro: 'codigo_invalido', mensagem: 'Código inválido ou expirado.' });
    return { mensagem: 'Senha alterada. Entre novamente.' };
  }
}
