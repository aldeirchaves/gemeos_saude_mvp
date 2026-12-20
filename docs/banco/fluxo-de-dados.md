# Fluxo de dados do Gêmeos Saúde

**Estado atual em 20-12-2026.** Os PRs #6 (proposta da tabela de paciente), #7 (autocadastro) e #8 (edição de
perfil) são **rascunho aguardando aprovação** na reunião de 21/12. Nada aqui foi mesclado na `main`. Este documento
descreve o que existe nesses rascunhos, não um sistema em produção.

Detalhes de cada etapa: [proposta-tabela-paciente.md](proposta-tabela-paciente.md),
[autocadastro.md](autocadastro.md), [perfil-paciente.md](perfil-paciente.md) e [banco-de-dados.md](banco-de-dados.md).

## 1. Autocadastro do paciente

```mermaid
flowchart LR
    P["Paciente"] --> T["Tela /cadastro"]
    T --> A["API: POST /pacientes/autocadastro"]
    A --> V{"Validação: CPF, senha e aceite LGPD"}
    V -->|"inválido"| E["Erro 400 em português, sem repetir dados"]
    V -->|"válido"| TX
    subgraph TX["Transação única: tudo é gravado ou nada é gravado"]
        direction TB
        PA["pessoas.paciente: CPF cifrado + HMAC"]
        CR["acesso.credencial: só o hash da senha"]
        CO["pessoas.consentimento_lgpd: aceite, versão do termo, finalidade, data"]
    end
```

Observações:
- O CPF é cifrado (AES-256-GCM) e ganha um HMAC-SHA-256 para detectar duplicidade. A senha vira hash (scrypt).
- CPF duplicado devolve o mesmo erro genérico de qualquer cadastro não concluído.
- O município é gravado em todas as linhas e vem de uma lista configurada no servidor.

## 2. Edição de perfil

```mermaid
flowchart LR
    P["Paciente"] --> T["Tela /perfil"]
    T --> A["API: GET e PATCH /pacientes/perfil"]
    A --> S{"Quem é o paciente? IdentificadorPaciente"}
    S -->|"sem identificação"| N["401: a tela mostra o modo demonstrativo"]
    S -->|"identificado"| TX
    subgraph TX["Transação única, filtrada pelo município da sessão"]
        direction TB
        PA["pessoas.paciente: lê ou altera nome, telefone, e-mail"]
        AU["auditoria.acesso_dado: registra leitura ou alteração, permitida ou negada"]
    end
```

Observações:
- CPF, data de nascimento e município **não são editáveis**: o pedido que os traga é recusado por inteiro (400).
- Não há id na URL. O paciente é sempre o da sessão. Paciente de outro município recebe 404.
- Hoje a identificação é **provisória, só em desenvolvimento**. Login real ainda não existe.
- A auditoria guarda só UUIDs, ação e resultado, sem CPF, nome nem contato.

## 3. O banco

- **8 schemas**, um por módulo da api: `acesso`, `pessoas`, `rede`, `agenda`, `clinico`, `avisos`, `auditoria` e
  `indicadores`. Cada módulo só acessa o próprio schema e não há chaves estrangeiras entre eles.
- **Isolamento por município:** Row-Level Security (RLS) por `app.municipio_id` **e** `WHERE municipio_id` explícito em
  toda consulta e atualização. O segundo existe porque, em desenvolvimento, o usuário do banco é superusuário e ignora a RLS.
- **Consentimento e auditoria só com inclusão:** gatilhos bloqueiam UPDATE, DELETE e TRUNCATE. Mudar o consentimento
  é incluir uma nova linha.
- **CPF cifrado + HMAC:** o CPF nunca é chave primária, não aparece em log, URL nem erro. Chaves vêm só de variáveis de ambiente.
- **Senha só hash:** nunca é guardada nem registrada; fica em `acesso.credencial`, separada da identidade.

## 4. Para quem analisa dados

| Situação | O que existe |
|---|---|
| **Hoje** | `scripts\docker.bat verificar-banco`: consulta somente leitura que mostra só contagens e formatos, sem CPF, nome ou contato. A estrutura das tabelas está em `docs/banco/`. |
| **Futuro** | Schema `indicadores` (hoje vazio) e dashboards da gestão, alimentados por interfaces públicas dos módulos, sem ler tabelas alheias. Dados agregados por município, com regras de privacidade a definir. |
| **Ainda não existe** | Login real (Keycloak ou sessão própria, decisão pendente) e biometria facial (só decisões para a reunião, nada implementado). |

Não há dados reais em nenhum ambiente: tudo é fictício.
