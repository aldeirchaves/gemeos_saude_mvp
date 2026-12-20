import { Injectable } from '@nestjs/common';

// Quem é o paciente que está fazendo a requisição, e de qual município.
// Quando existir login (Keycloak ou sessão própria), uma nova implementação de IdentificadorPaciente
// lê a sessão JÁ VALIDADA e devolve estes dois valores. O resto do código não muda.
// Regra: o município NUNCA vem do corpo, da URL ou de cabeçalho enviado pela tela.
export interface SessaoPaciente {
  pacienteId: string;
  municipioId: string;
  provisoria: boolean;
}

export abstract class IdentificadorPaciente {
  // Devolve null quando não há paciente identificado (a api responde 401).
  abstract identificar(): SessaoPaciente | null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// PROVISÓRIO, SÓ PARA DESENVOLVIMENTO. Não é autenticação: apenas fixa, por variável de ambiente,
// "qual paciente fictício" a api deve considerar logado enquanto não existe login. Não aceita nada
// vindo do cliente (nem cabeçalho), então não dá para trocar de paciente pela rede.
// Só funciona quando PERFIL_IDENTIFICACAO_DEV=true E NODE_ENV=development. A imagem de produção usa
// NODE_ENV=production, então fica desligado mesmo se a variável vazar para outro ambiente.
// Decisão pendente para a equipe: será removido quando o login existir.
@Injectable()
export class IdentificadorPacienteDev extends IdentificadorPaciente {
  identificar(env: NodeJS.ProcessEnv = process.env): SessaoPaciente | null {
    if (env.PERFIL_IDENTIFICACAO_DEV !== 'true' || env.NODE_ENV !== 'development') return null;
    const pacienteId = (env.PERFIL_DEV_PACIENTE_ID ?? '').trim().toLowerCase();
    const municipioId = (env.PERFIL_DEV_MUNICIPIO_ID ?? '').trim().toLowerCase();
    if (!UUID.test(pacienteId) || !UUID.test(municipioId)) return null;
    return { pacienteId, municipioId, provisoria: true };
  }
}
