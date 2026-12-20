# Autocadastro de paciente (rascunho)

**Status: RASCUNHO para a reunião de 21/12. Depende da proposta de tabela, que ainda não foi aprovada
([proposta-tabela-paciente.md](proposta-tabela-paciente.md)). Não mesclar na `main` sem aprovação.**

## O que existe

| Parte | Onde |
|---|---|
| Endpoint `GET /pacientes/autocadastro/config` (municípios e termo) | `apps/api/src/modules/pessoas/autocadastro/` |
| Endpoint `POST /pacientes/autocadastro` | idem |
| Validação de CPF, proteção do CPF (AES-256-GCM + HMAC-SHA-256) | `pessoas/cpf.ts`, `autocadastro/protecao-cpf.ts` |
| Hash de senha (scrypt, do próprio Node) e credencial | `apps/api/src/modules/acesso/` |
| Filtro global de erros (não devolve nem registra corpo, CPF ou detalhe do banco) | `apps/api/src/comum/filtro-excecoes.ts` |
| Tela `/cadastro` | `apps/web/src/routes/cadastro.tsx` |
| Migration da credencial de senha (não aprovada; desenho na [seção 1.1 da proposta](proposta-tabela-paciente.md)) | `db/migrations/V003__credencial_senha.sql` |
| Verificação do banco, somente leitura | `scripts\docker.bat verificar-banco` (SQL em `scripts/sql/verificar-autocadastro.sql`) |
| Testes | `apps/api/test/autocadastro.spec.ts`, `apps/api/test/protecao.spec.ts` |

O cadastro grava, em uma única transação: paciente, credencial (hash da senha) e consentimento LGPD (aceite, versão
do termo, finalidade e data). Se qualquer passo falhar, nada é gravado.

O perfil do paciente (consultar e editar) vem na etapa seguinte: [perfil-paciente.md](perfil-paciente.md).

## Por que a senha fica em tabela separada (V003)

A V003 não é um remendo para caber o campo de senha: é o desenho. Identidade (`pessoas.paciente`) e acesso
(`acesso.credencial`) são dados de natureza diferente, com donos, riscos e permissões diferentes. A credencial
é ligada ao paciente só pelo UUID, sem chave estrangeira entre schemas, e herda o mesmo isolamento por município.
O raciocínio completo está na [seção 1.1 da proposta](proposta-tabela-paciente.md). O algoritmo do hash
está registrado no [ADR 0007](../adr/0007-hash-de-senha-com-scrypt.md).

## Resultado do teste ponta a ponta (20/12/2026)

Ambiente subido pelos scripts do projeto, migrations V001, V002 e V003 aplicadas sem erro, dados 100% fictícios:

| Caso | Resultado |
|---|---|
| Cadastro válido | 201; criou paciente, credencial e consentimento em uma transação |
| CPF duplicado (mesmo CPF, outra formatação) | 400 com a mensagem genérica de "cadastro não concluído"; nada gravado |
| Sem aceite LGPD | 400 com erro no campo de aceite; nada gravado |
| CPF inválido | 400 sem repetir o número |
| JSON malformado contendo CPF | 400 genérico, sem trecho do corpo (corrigido, ver abaixo) |
| Banco (`verificar-banco`) | CPF cifrado (39 bytes) e hash de 32 bytes em todos os pacientes; nenhum CPF legível na cifra; senha só em formato scrypt; consentimento com versão, finalidade e data |
| Logs da api | nenhuma ocorrência de CPF, senha ou máscara |

Problemas encontrados e corrigidos: o Nest converte erro de JSON malformado em um 400 comum e o filtro de erros o
repassava com a mensagem do parser (que pode citar um trecho do corpo). O filtro agora troca qualquer 400 que não seja
nosso (sem a chave `erro`) por uma resposta genérica, com teste automatizado.

## Como testar

Testes automatizados (não precisam de banco nem Docker):

```
cd apps/api
npm test
```

Ponta a ponta (com Docker): adicione ao `infra/docker/.env` as variáveis de autocadastro de
`infra/docker/.env.example` (valores fictícios de desenvolvimento) e rode `scripts\docker.bat dev`. Abra
`http://localhost:8080/cadastro`. Depois confira o banco com `scripts\docker.bat verificar-banco`, que só mostra
contagens e formatos. Sem as variáveis o endpoint responde 503 de propósito.

Atenção: `scripts\subir.bat` (modo `up`) serve a tela, mas ainda não repassa `/api` para a api; esse repasse só
existe no modo `dev`. Em produção caberá ao `proxy` (Caddy). Enquanto isso, a tela só envia o formulário no modo `dev`.

## Regras seguidas

- CPF só no corpo do POST. Nunca em URL, log ou mensagem de erro; CPF inválido é recusado sem repetir o número.
- CPF guardado cifrado, com HMAC para busca e unicidade. Chaves só por variável de ambiente.
- Senha só como hash scrypt (N=2^15, r=8, p=3). A senha em texto nunca é gravada.
- Sem aceite LGPD (valor `true` exato) o cadastro é recusado, e a versão do termo precisa ser a atual.
- CPF já cadastrado devolve a mesma mensagem genérica de "cadastro não concluído", sem município nem confirmação.
- O município da sessão é definido na transação (`app.municipio_id`) antes de qualquer gravação, para a RLS valer.

## Limites conhecidos (para a equipe)

- **Existência do CPF:** uma resposta genérica não esconde tudo, pois quem tenta já percebe que o cadastro falhou
  só nesse caso. Esconder de verdade exige um fluxo com confirmação por e-mail ou SMS.
- **RLS não foi exercitada:** o usuário do banco no Compose é superusuário e ignora a RLS. É preciso criar a role
  restrita da `api` antes de dados reais.
- **Sem limite de tentativas** (rate limit) e sem proteção contra robôs. Hoje a rota é pública.
- **Município:** lista provisória por variável de ambiente (`MUNICIPIOS_AUTOCADASTRO`), até existir o catálogo.
- **Sexo:** a tabela exige o campo; o autocadastro grava `nao_informado` (edição de perfil fica para depois).
- **Menores de idade:** não há regra; a decisão é da equipe.
- **Termo LGPD:** texto, versão e finalidade são provisórios (`autocadastro/termo.ts`).
