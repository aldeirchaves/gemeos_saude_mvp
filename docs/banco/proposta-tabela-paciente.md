# Proposta: tabela inicial de paciente

**Status: PROPOSTA para aprovação da equipe na reunião de 21/12. Não é decisão tomada.**
Nada aqui foi executado. A migration proposta está em
[db/migrations/V002__paciente_consentimento_auditoria.sql](../../db/migrations/V002__paciente_consentimento_auditoria.sql).

Hoje o banco tem só `public.ambiente` e 8 schemas vazios (veja [banco-de-dados.md](banco-de-dados.md)).
Todos os exemplos abaixo são fictícios.

> Aviso: o script `db/migrate.sh` aplica **todos** os arquivos de `db/migrations/`. Se o V002 for
> para a `main` antes da aprovação, ele será aplicado no próximo `docker compose up`.

## 1. Visão geral

| Tabela | Schema | Para que serve |
|---|---|---|
| `paciente` | `pessoas` | Cadastro de identificação do paciente (sem dado clínico) |
| `consentimento_lgpd` | `pessoas` | Histórico de aceites e revogações do termo LGPD |
| `acesso_dado` | `auditoria` | Registro de quem acessou dado de qual paciente |

Relações: `consentimento_lgpd` aponta para `paciente`. `acesso_dado` guarda o UUID do paciente,
**sem chave estrangeira**, porque cada módulo só acessa o próprio schema e porque o registro de
auditoria deve existir mesmo que o cadastro mude.

## 1.1 Onde fica a senha: tabela própria, no módulo `acesso`

A senha **não** é coluna de `pessoas.paciente`. Ela fica em `acesso.credencial`
([V003](../../db/migrations/V003__credencial_senha.sql)), uma tabela separada, ligada ao paciente só pelo UUID.
Isso segue o padrão que o projeto já adota: **separar dado de identidade de dado de acesso**.

- **Quem é a pessoa** (nome, nascimento, contato, CPF) é identificação e vive em `pessoas`. **Como a pessoa entra**
  (hash da senha, e no futuro tentativas, bloqueio, segundo fator) é acesso e vive em `acesso`.
- Cada módulo tem schema próprio e só mexe nas próprias tabelas; por isso não há chave estrangeira entre os dois
  schemas, só o `paciente_id` guardado como UUID.
- Uma pessoa pode ter mais de um papel (paciente, profissional), e o login não pode depender de um papel
  ([padroes-saude-e-integracoes.md](../padroes-saude-e-integracoes.md), seção 3).
- Consultas de cadastro e listagens de pacientes nunca carregam o hash da senha por engano, porque ele nem está na tabela.
- Permissões e privilégios podem ser diferentes: no futuro, só a role de login precisa ler `acesso.credencial`.
- Se a autenticação mudar (ADR 0004 propõe Keycloak), a tabela de credencial sai ou é substituída sem tocar no cadastro.
- Tem o mesmo isolamento por município (coluna `municipio_id` e RLS) e o mesmo `criado_em`/`atualizado_em`.

Campos: `id` (uuid, chave primária), `paciente_id` (uuid, único), `municipio_id` (uuid), `senha_hash` (texto, formato
`scrypt$...`, nunca a senha), `criado_em`, `atualizado_em`. Decisão sobre o algoritmo: [ADR 0007](../adr/0007-hash-de-senha-com-scrypt.md).

## 2. Tabela `pessoas.paciente`

Chave primária: `id` (UUID gerado pelo banco). Nenhuma chave estrangeira.

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| `id` | uuid | sim | chave primária, `gen_random_uuid()` |
| `municipio_id` | uuid | sim | município do atendimento; base do isolamento |
| `nome_completo` | text | sim | não pode ser vazio |
| `data_nascimento` | date | sim | só data, sem fuso |
| `sexo` | text | sim | `feminino`, `masculino`, `outro`, `nao_informado` |
| `telefone` | text | não | texto, para não perder zeros |
| `email` | text | não | |
| `cpf_cifrado` | bytea | não | CPF criptografado |
| `cpf_hash` | bytea | não | HMAC-SHA-256 do CPF (32 bytes) |
| `cpf_chave_versao` | smallint | não | qual chave foi usada, para permitir troca de chave |
| `criado_em` | timestamptz | sim | padrão `now()` |
| `atualizado_em` | timestamptz | sim | atualizado por gatilho a cada UPDATE |

Regras no banco: os três campos de CPF são todos preenchidos ou todos vazios; `cpf_hash` é único
quando existe; índice por `municipio_id`. O CPF pode ficar vazio para permitir cadastro provisório,
menores e estrangeiros (ponto citado em [padroes-saude-e-integracoes.md](../padroes-saude-e-integracoes.md)).

Exemplo fictício de linha (CPF omitido de propósito):
`nome_completo = 'Maria Exemplo da Silva'`, `data_nascimento = '1990-01-01'`, `sexo = 'feminino'`.

### 2.1 CPF: por que dois campos

- **Nunca é chave primária.** A chave é o UUID; o CPF é só um atributo protegido.
- `cpf_cifrado` guarda o CPF de forma que só a `api`, com a chave, consiga ler. Serve para quando o CPF
  precisa ser mostrado ou conferido de volta.
- `cpf_hash` serve para **buscar e garantir unicidade**. A criptografia correta gera resultado diferente
  a cada vez, então não dá para procurar nem comparar pelo campo cifrado. O hash é sempre igual para o
  mesmo CPF, e por isso permite "esse CPF já existe?" sem descriptografar nada.
- O hash proposto é **HMAC com chave secreta**, não hash simples. CPF tem poucas combinações; um hash
  simples poderia ser descoberto testando todas elas.
- `cpf_chave_versao` permite trocar a chave no futuro sem perder o histórico.
- O CPF nunca entra em log, URL, evento ou mensagem de erro (regra do projeto, a ser garantida na `api`).
- A chave fica fora do banco e do Git (variável de ambiente ou cofre).

## 3. Aceite LGPD: `pessoas.consentimento_lgpd`

Chave primária: `id` (uuid). Chave estrangeira composta: (`paciente_id`, `municipio_id`) → `paciente`.

| Campo | Tipo | Observação |
|---|---|---|
| `id` | uuid | chave primária |
| `paciente_id` | uuid | de quem é o aceite |
| `municipio_id` | uuid | igual ao do paciente (garantido pela chave composta) |
| `acao` | text | `aceite` ou `revogacao` |
| `termo_versao` | text | versão do termo aceito (ex.: `v0-exemplo`) |
| `finalidade` | text | para que o dado será usado |
| `registrado_em` | timestamptz | data e hora do registro |

**Sem apagar histórico:** a tabela só aceita inclusão. UPDATE, DELETE e TRUNCATE são bloqueados por
gatilho. Revogar é incluir uma nova linha `revogacao`; o estado atual é a linha mais recente de cada
finalidade. Isso mantém o histórico completo.

## 4. Isolamento por município

Camadas propostas:

1. **Coluna `municipio_id`** obrigatória em todas as três tabelas. Nos consentimentos, a chave estrangeira
   composta impede um consentimento de um município apontar para paciente de outro.
2. **RLS (Row-Level Security) no banco**, ligada e forçada nas três tabelas. A política só deixa ver e
   gravar linhas cujo `municipio_id` seja igual a `app.municipio_id`, valor definido pela `api` em cada
   transação a partir da sessão já validada.
3. **Negar por padrão:** sem `app.municipio_id`, a comparação não é verdadeira e nenhuma linha aparece.
4. **A `api` nunca aceita o município vindo da tela.** Ele vem do login/sessão.
5. **Testes obrigatórios:** usuário do município A não vê nem grava paciente do município B, rodando com
   a role real da `api`.

Limites a conhecer: superusuário e roles com `BYPASSRLS` ignoram a RLS, e o Compose atual usa o usuário
de inicialização na `api`. Isso precisa mudar antes de qualquer dado real. As roles e GRANTs não estão
nesta migration.

Atenção: o índice único do `cpf_hash` é global, mas a RLS esconde linhas de outros municípios. Um cadastro
com CPF já existente em outro município falharia com erro de duplicidade, revelando que o CPF existe.
Veja a decisão 3.

## 5. Auditoria só com inclusão: `auditoria.acesso_dado`

Chave primária: `id` (uuid). Sem chave estrangeira.

| Campo | Tipo | Observação |
|---|---|---|
| `id` | uuid | chave primária |
| `municipio_id` | uuid | município do acesso |
| `ator_id` | uuid | quem acessou (UUID interno) |
| `paciente_id` | uuid | de quem foi o dado acessado (UUID interno) |
| `acao` | text | `leitura`, `criacao`, `alteracao`, `emergencia` |
| `resultado` | text | `permitido` ou `negado` |
| `finalidade` | text | motivo; a `api` deve exigir em acesso de emergência |
| `ocorrido_em` | timestamptz | momento do acesso |

Como impede alteração: gatilhos bloqueiam UPDATE, DELETE e TRUNCATE com erro; a RLS também vale aqui.
Não há CPF nem nome na tabela, só UUIDs.

Limite honesto: gatilho não impede quem é dono do banco ou superusuário de desligá-lo. Para proteção
real, falta uma migration futura com roles: usuário da `api` só com INSERT e SELECT, além de cópia e
monitoramento fora da aplicação.

## 6. Mapeamento para FHIR Patient

Só alinhamento de desenho. Nenhuma integração RNDS é implementada, e os perfis e URIs oficiais devem ser
extraídos do guia do receptor, não inventados.

| Nosso campo | Campo FHIR | Observação |
|---|---|---|
| `pessoas.paciente.id` | `Patient.id` | UUID interno; ainda não é o identificador da RNDS |
| `nome_completo` | `Patient.name.text` | nome social não está nesta proposta |
| `data_nascimento` | `Patient.birthDate` | |
| `sexo` | `Patient.gender` | `feminino`→`female`, `masculino`→`male`, `outro`→`other`, `nao_informado`→`unknown` |
| `telefone` | `Patient.telecom` (`system = phone`) | |
| `email` | `Patient.telecom` (`system = email`) | |
| CPF (`cpf_cifrado`, decifrado só na `api`) | `Patient.identifier` | sistema (URI) do CPF vem do guia do receptor |
| `atualizado_em` | `Patient.meta.lastUpdated` | |
| `criado_em` | sem correspondência direta | |
| `municipio_id` | sem correspondência direta | é contexto de autorização, não endereço nem naturalidade |
| `consentimento_lgpd` | `Consent` | referência de registro, não substitui a política do servidor |
| `auditoria.acesso_dado` | `AuditEvent` | |

## 7. Decisões para a equipe aprovar

Não devem ser decididas sozinhas. O que está na migration é só sugestão.

1. **Método de criptografia do CPF:** algoritmo, onde a criptografia acontece (`api` ou banco), guarda e
   rotação da chave, recuperação em caso de perda. Também confirmar HMAC-SHA-256 para o `cpf_hash`.
2. **Texto e versão do termo LGPD:** redação, formato do número de versão, finalidades possíveis, base
   legal (consentimento é só uma das hipóteses da LGPD), e quem aceita por dependentes (tutor).
3. **Regra exata de isolamento por município:** `municipio_id` é uuid sem FK ou código IBGE? Onde fica o
   catálogo de municípios? Profissional pode atuar em mais de um município? CPF único global ou por
   município (e o risco de revelar existência descrito na seção 4)? Quais roles e GRANTs?
4. **Biometria facial: fora desta proposta.** Dado sensível, precisa de desenho e consentimento próprios.
5. Pontos menores: valores de `sexo` e se haverá nome social e identidade de gênero; CPF opcional ou
   obrigatório no autocadastro; telefone e e-mail no cadastro do paciente ou em tabela própria de contato.

## 8. O que ficou fora

- Biometria facial.
- Roles do banco, GRANTs e ajuste do usuário da `api` no Compose.
- Login, sessão e perfis (módulo `acesso`). Só a credencial de senha existe, na V003 (seção 1.1).
- Tutor e dependentes, endereço, nome social, CNS.
- Catálogo de municípios e vínculo profissional-paciente.
- Dados clínicos (módulo `clinico`) e qualquer integração RNDS.
- Seed, testes automatizados de acesso e a execução da migration.
