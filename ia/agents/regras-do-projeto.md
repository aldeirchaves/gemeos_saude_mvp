# CLAUDE.md — Gêmeos Saúde

> Rascunho v0.2 (05/12/2026). Seções marcadas com **[PENDENTE]** serão completadas quando o código do Lovable for importado.
> Este arquivo contém as regras permanentes do projeto. Leia-o inteiro antes de qualquer tarefa. Em caso de conflito entre este arquivo e um pedido, **pare e pergunte**.

---

## 1. Sobre o projeto

O **Gêmeos Saúde** (Instituto Saúde Aberta, ONG) é uma plataforma que conecta pacientes, profissionais de saúde e gestão municipal, integrando as redes pública, privada e conveniada. Piloto em um município do estado do Rio de Janeiro.

Módulos:
- **Paciente** (mobile-first): consultas, agendamentos, exames, sinais vitais, lembretes, uso offline.
- **Profissional de saúde**: agenda e prontuário com acesso autorizado e auditado.
- **Gestão (prefeituras)**: unidades, profissionais, perfis e permissões, painéis e indicadores.

Equipe: Aldeir Chaves (Gerente de Projetos), Leandro Veiga e Pietra Cavalheiri (Desenvolvimento).
Prazo do MVP: 90 dias a partir de 30/11/2026.

**Este sistema trata dados de saúde, que são dados pessoais sensíveis pela LGPD. Segurança e privacidade têm prioridade sobre velocidade.**

### Escopo do MVP

**Entra no MVP:** cadastro e login com perfis (paciente, tutor, profissional, gestor, administrador); agenda de consultas e exames; lembretes; prontuário básico (sinais vitais, resultados, documentos); auditoria; painéis básicos da gestão.

**NÃO entra no MVP (fases futuras):** integração com RNDS, e-SUS/PEC, CNS e laboratórios; telemedicina; assinatura e receita digital; IA preditiva; imagens médicas (DICOM).
Não implemente nada fora do escopo sem uma tarefa aprovada no ClickUp.

---

## 2. Arquitetura

- **Decidido (ata de 30/11/2026):** Docker em todos os ambientes (desenvolvimento, homologação e produção), com homologação e produção em servidor dedicado.
- **Proposta de 02/12/2026, [PENDENTE: confirmar]:** monólito modular em contêineres, descrito abaixo.

| Contêiner | Função |
|---|---|
| `proxy` | Caddy: HTTPS e porta de entrada única. Único contêiner exposto à internet |
| `web` | Frontend React + TypeScript (base importada do Lovable) |
| `api` | Monólito modular com os módulos de negócio |
| `worker` | Tarefas em segundo plano: lembretes, e-mails, relatórios |
| `auth` | Keycloak: login, MFA, perfis **[PENDENTE: confirmar]** |
| `db` | PostgreSQL 16, sem porta exposta |

Módulos da `api` (cada um isolado, como um futuro microsserviço):
`acesso`, `pessoas`, `rede`, `agenda`, `clinico`, `avisos`, `auditoria`, `indicadores`.

Regras de arquitetura:
- Cada módulo tem **seu próprio schema** no PostgreSQL e só acessa as próprias tabelas.
- Módulos se comunicam por **interfaces públicas** ou por **eventos** (tabela outbox), **nunca** lendo tabelas de outro módulo.
- O modelo de dados segue os recursos do **HL7 FHIR** (Patient, Practitioner, PractitionerRole, Organization, Location, Appointment, Slot, ServiceRequest, Observation, DiagnosticReport, DocumentReference, AuditEvent, Consent), para facilitar a integração futura com a RNDS.
- Usar **CNES** para identificar estabelecimentos e **SIGTAP** para códigos de procedimentos.

---

## 3. Stack

- Frontend: React + TypeScript, responsivo e mobile-first. Distribuição no celular: **[PENDENTE: decidir entre PWA e Capacitor (apps nas lojas)]**.
- Backend: **[PENDENTE: confirmar linguagem — recomendado TypeScript/NestJS]**.
- Banco: PostgreSQL 16. Migrations SQL versionadas **[PENDENTE: confirmar ferramenta, ex.: Flyway]**.
- Autenticação: Keycloak (OIDC + MFA) **[PENDENTE: confirmar]**.
- Testes: Vitest (unitários), Playwright (ponta a ponta), k6 (estresse e performance).
- Infra: Docker + Docker Compose. CI/CD no GitHub Actions. Tarefas no ClickUp.

---

## 4. Estrutura do repositório **[PENDENTE]**

Proposta inicial (ajustar após analisar o código do Lovable):

```
gemeos-saude/
├── apps/web/            # frontend React (Lovable)
├── apps/api/            # monólito modular
│   └── src/modules/     # acesso, pessoas, rede, agenda, clinico, avisos, auditoria, indicadores
├── apps/worker/
├── db/migrations/       # scripts SQL versionados
├── db/seed/             # dados FICTÍCIOS para desenvolvimento
├── infra/               # docker-compose, Caddy, Keycloak
├── tests/e2e/           # Playwright
├── tests/load/          # k6
└── docs/                # arquitetura, ADRs, regras de acesso
```

---

## 5. Comandos **[PENDENTE]**

Preencher após a importação do código:
- Subir o ambiente: `docker compose up -d`
- Rodar migrations: `[PENDENTE]`
- Popular dados fictícios: `[PENDENTE]`
- Testes unitários: `[PENDENTE]`
- Testes E2E: `[PENDENTE]`
- Lint e formatação: `[PENDENTE]`

---

## 6. Regras inegociáveis de acesso e permissões

Princípios:
1. **Negar por padrão.** Nenhum acesso existe sem permissão explícita.
2. **Menor privilégio.** Cada perfil vê somente o necessário para a sua função.
3. **A regra vale no servidor e no banco.** Esconder um botão na tela **não** é segurança. Toda verificação acontece na `api` e, para isolamento de dados, também no banco (Row-Level Security).
4. **Toda regra de acesso tem teste automatizado.** Sem teste, a funcionalidade não entra.
5. **Todo acesso a dado de saúde é auditado.**

Regras por perfil:
- **Paciente**: acessa somente os próprios dados e os dos dependentes sob sua tutela formal. **Nunca** dados de outro paciente.
- **Profissional de saúde**: acessa somente pacientes com **vínculo ativo** (atendimento ou consentimento) e somente funções clínicas da sua habilitação. Acesso de emergência sem vínculo exige justificativa, gera alerta e é auditado.
- **Gestor**: acessa funções de gestão **somente do próprio município** e somente **dados agregados ou anonimizados**. **Nunca** lê prontuário individual.
- **Administrador**: concede perfis e permissões apenas a quem tem licença para a função; toda concessão é registrada (quem concedeu, para quem, quando).
- **Município**: nenhum dado atravessa de um município para outro.

Testes de acesso obrigatórios (mínimo):
- Paciente A não lê dados do paciente B.
- Profissional sem vínculo não lê o prontuário.
- Gestor não lê dado clínico individual.
- Usuário de um município não vê dados de outro.
- Usuário sem licença não acessa funções de gestão ou administração.
- Toda leitura de dado clínico gera registro de auditoria.

---

## 7. Dados, privacidade e LGPD

- **CPF**: usado como identificador de login; armazenado **criptografado**, com hash para busca. A chave primária interna é sempre **UUID**. O CPF **nunca** aparece em logs, eventos, URLs ou mensagens de erro.
- Dados de identificação (módulo `pessoas`) ficam separados dos dados clínicos (módulo `clinico`), ligados apenas pelo UUID.
- Dados clínicos **não são apagados**: correções criam nova versão, com histórico.
- A trilha de auditoria **só aceita inclusão** (sem UPDATE ou DELETE).
- Coletar somente dados com finalidade declarada (minimização).
- **Consentimento**: o paciente (ou seu tutor) concede e revoga o acesso de profissionais aos seus dados. Todo consentimento e revogação é registrado. O paciente pode ver quem acessou seus dados.

### Uso offline (app do paciente)
- Dados podem ficar em cache local apenas o tempo necessário e devem ser sincronizados assim que houver conexão.
- Toda operação de escrita enviada pelo app carrega uma **chave de idempotência**, para não duplicar registros na sincronização.
- Em conflito de dados clínicos, **o servidor prevalece**; o app informa o usuário.
- Ao sair da conta, o cache local é apagado.

### Notificações
- Canais previstos: notificação no app, e-mail; SMS e WhatsApp quando aprovados.
- **Nunca** colocar dado de saúde no conteúdo da notificação (ex.: "Você tem um lembrete no Gêmeos Saúde", e não o nome do exame ou do medicamento).

---

## 8. Banco de dados

- Toda mudança de estrutura é um **script de migration versionado** no Git. **Nunca** alterar o banco manualmente.
- Migrations devem ser **compatíveis com a versão anterior** da aplicação (deploy sem quebrar quem está rodando).
- Desenvolvimento usa banco **local** (Docker) com dados **fictícios** do seed.
- **Nunca** conectar o ambiente local ao banco de homologação ou produção.
- **Nunca** copiar dados reais de produção para desenvolvimento ou homologação.

---

## 9. Segurança de código e infraestrutura

- **Nenhum segredo no código ou no Git** (senhas, chaves, tokens). Usar variáveis de ambiente; o repositório contém apenas `.env.example`, sem valores reais.
- Validar toda entrada na `api` (nunca confiar no frontend).
- Consultas ao banco sempre parametrizadas (sem concatenar SQL).
- Contêineres com imagem de versão fixa, **sem usuário root**, com limite de memória.
- Somente o `proxy` expõe portas. `db`, `auth` e `worker` ficam na rede interna.
- Não adicionar dependências novas sem justificar; preferir bibliotecas mantidas e amplamente usadas.

---

## 10. Qualidade e testes

- Toda funcionalidade nasce **com testes** (unitários e, quando houver tela ou fluxo, E2E).
- Regras de acesso sempre com testes (seção 6).
- O pipeline bloqueia o merge se algum teste, lint ou varredura de segurança falhar.
- Código legível vale mais que código esperto. Nomes claros, funções pequenas.

---

## 11. Fluxo de trabalho Git

- Uma tarefa do ClickUp = uma branch = um pull request.
- Nome de branch: `tipo/id-curto-descricao` (ex.: `feat/CU-123-agendar-consulta`). **[PENDENTE: confirmar padrão com a equipe]**
- Commits pequenos, no padrão **Conventional Commits** (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`), base do changelog gerado por IA.
- A branch `main` é protegida: todo código entra por pull request **revisado por uma pessoa**.

---

## 12. Como o Claude deve trabalhar neste projeto

- **Planeje antes de alterar.** Para qualquer tarefa não trivial, apresente o plano e aguarde aprovação.
- **Mudanças pequenas e focadas** na tarefa pedida. Não refatore o que não foi pedido sem perguntar.
- **Em dúvida sobre segurança, acesso ou dados de saúde: pare e pergunte.**
- Explique o que mudou e por quê ao final de cada tarefa, incluindo os testes adicionados.
- Não altere as regras deste arquivo sem aprovação explícita da equipe.

### ClickUp
- Workspace "Aldeir Chaves", espaço **"Gêmeos Saúde MVP"**.
- **Ler** tarefas, descrições e comentários: livre.
- **Comentar, mudar status ou criar tarefas**: somente após aprovação explícita do Leandro. Sempre mostre antes o texto e a mudança propostos.
- **Nunca** apagar tarefas, listas ou comentários.
- Ao concluir uma tarefa, proponha um comentário curto: o que foi feito, link do pull request e testes adicionados.

---

## 13. NUNCA faça

- Nunca exponha dados de um paciente a outro usuário sem permissão.
- Nunca implemente controle de acesso apenas no frontend.
- Nunca coloque segredos, senhas ou chaves no código ou no Git.
- Nunca use dados reais de pacientes em desenvolvimento, testes ou exemplos.
- Nunca conecte o ambiente local ao banco de produção.
- Nunca altere o banco sem migration versionada.
- Nunca grave CPF ou dados de saúde em logs.
- Nunca apague dados clínicos ou registros de auditoria.
- Nunca desative testes, lint ou verificações de segurança para "fazer passar".
- Nunca faça merge sem revisão humana.

---

## 14. Referências

- `docs/contexto-e-decisoes.md` — atas, decisões e pendências da equipe
- `docs/regras-de-acesso.md` — regras de permissão por perfil
- `docs/arquitetura.md` — arquitetura proposta para o MVP (02/12/2026), aguardando confirmação
- `docs/historico/` — primeira proposta (microsserviços/AWS), substituída; **não usar como referência**
- `docs/referencias-rnds-fhir.md` — RNDS, Web Atendimento SUS e HL7 FHIR
- `docs/adr/` — registros de decisão
- RNDS: https://www.gov.br/saude/pt-br/composicao/seidigi/rnds
- HL7 FHIR: https://hl7.org/fhir/overview.html
