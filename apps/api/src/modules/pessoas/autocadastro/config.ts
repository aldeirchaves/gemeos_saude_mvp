// Configuração do autocadastro, lida só de variáveis de ambiente (nunca do código).
// Valores de desenvolvimento, fictícios, estão em infra/docker/.env.example.
// Se algo faltar, o cadastro fica indisponível; as mensagens citam só o NOME da variável.

export interface MunicipioPermitido {
  id: string;
  nome: string;
}

export interface ConfigAutocadastro {
  chaveCriptografia: Buffer;
  chaveHmac: Buffer;
  chaveVersao: number;
  municipios: MunicipioPermitido[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function chaveHex(valor: string | undefined): Buffer | null {
  return valor && /^[0-9a-f]{64}$/i.test(valor) ? Buffer.from(valor, 'hex') : null;
}

// Formato: "uuid|Nome,uuid|Nome". Lista provisória até existir o catálogo de municípios (módulo rede).
function lerMunicipios(valor: string | undefined): MunicipioPermitido[] {
  return (valor ?? '')
    .split(',')
    .map((item) => item.split('|'))
    .filter(([id, nome]) => id && nome && UUID.test(id.trim()))
    .map(([id, nome]) => ({ id: id.trim().toLowerCase(), nome: nome.trim() }));
}

export function carregarConfig(env: NodeJS.ProcessEnv = process.env): ConfigAutocadastro | null {
  const chaveCriptografia = chaveHex(env.CPF_CRIPTO_CHAVE);
  const chaveHmac = chaveHex(env.CPF_HMAC_CHAVE);
  const municipios = lerMunicipios(env.MUNICIPIOS_AUTOCADASTRO);
  const versao = Number(env.CPF_CHAVE_VERSAO ?? '1');
  if (
    !chaveCriptografia ||
    !chaveHmac ||
    chaveCriptografia.equals(chaveHmac) ||
    municipios.length === 0 ||
    !Number.isInteger(versao) ||
    versao < 1 ||
    versao > 32767
  ) {
    return null;
  }
  return { chaveCriptografia, chaveHmac, chaveVersao: versao, municipios };
}
