# Banco de dados — Gêmeos Saúde

Situação em 20/12/2026. Este documento descreve **apenas o que existe hoje** no repositório:
a migration `db/migrations/V001__schemas_por_modulo.sql` e o seed `db/seed/001_marcador_dev.sql`.
Ainda **não existe nenhuma tabela de negócio** (paciente, profissional, consulta etc.).

Banco: PostgreSQL 16. Toda mudança de estrutura deve ser uma migration versionada no Git.

## 1. Schemas (um por módulo da api)

A migration V001 só cria os schemas, vazios. Cada módulo da `api` só deve acessar o próprio schema.

| Schema | Módulo | Situação hoje |
|---|---|---|
| `acesso` | acesso | criado, sem tabelas |
| `pessoas` | pessoas | criado, sem tabelas |
| `rede` | rede | criado, sem tabelas |
| `agenda` | agenda | criado, sem tabelas |
| `clinico` | clinico | criado, sem tabelas |
| `avisos` | avisos | criado, sem tabelas |
| `auditoria` | auditoria | criado, sem tabelas |
| `indicadores` | indicadores | criado, sem tabelas |

Não há chaves estrangeiras entre schemas. Pelas regras do projeto, os módulos não devem ler tabelas uns dos outros;
a ligação futura entre dados de identificação (`pessoas`) e clínicos (`clinico`) será só pelo UUID.

## 2. Tabelas

Existe uma única tabela, e ela é só um marcador do ambiente de desenvolvimento.

### `public.ambiente`

- **Para que serve:** registrar que o banco local foi populado com dados fictícios. Criada pelo seed, não por migration.
- **Chave primária:** `chave`.
- **Chaves estrangeiras:** nenhuma.
- **Relações:** nenhuma com outras tabelas.

| Campo | Tipo | Observação |
|---|---|---|
| `chave` | text | chave primária |
| `valor` | text | obrigatório (NOT NULL) |

Conteúdo atual: uma linha, `seed` = `dados ficticios de desenvolvimento`.

## 3. Regras de segurança

| Regra | Situação no banco hoje |
|---|---|
| CPF nunca é chave primária (a chave interna é sempre UUID) | **Pendente.** Não há tabela de pessoas nem coluna de CPF ainda. A regra vale para as próximas migrations. |
| CPF guardado criptografado, com hash para busca | **Pendente.** Não implementado. |
| CPF nunca aparece em log, URL, evento ou mensagem de erro | **Pendente de verificação.** Não existe CPF no código nem no banco, então nada vaza hoje; quando o CPF entrar, é preciso testar. |
| Dados de desenvolvimento e teste sempre fictícios | **Cumprida.** O seed só contém o marcador, sem pessoa, CPF ou dado de saúde. O ambiente local usa banco local em Docker. |
| Isolamento por município | **Pendente.** Não há coluna de município nem Row-Level Security (RLS) no schema. Hoje nada impede um município de ver dados de outro, porque ainda não há dados. |
| Auditoria só aceita inclusão (sem UPDATE/DELETE) | **Pendente.** O schema `auditoria` existe, mas sem tabela nem bloqueio. |
| Dados clínicos não são apagados (correção cria nova versão) | **Pendente.** Schema `clinico` vazio. |

## 4. O que ainda falta

Para a entrega de segunda, 21/12, ainda é preciso:

- **Autocadastro com CPF e senha, com aceite LGPD:** criar as tabelas de pessoas e de acesso (UUID como chave, CPF criptografado + hash) e o registro do aceite/consentimento.
- **Edição de perfil:** campos editáveis do perfil e regra de quem pode editar o quê.
- **Biometria facial:** definir onde e como guardar o dado biométrico (dado sensível) e o consentimento específico.
- Também pendentes por trás dessas entregas: município nas tabelas com RLS e trilha de auditoria somente de inclusão.
