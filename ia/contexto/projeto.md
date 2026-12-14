# Contexto do projeto

Gêmeos Saúde, Instituto Saúde Aberta: plataforma para pacientes, profissionais e gestão municipal.
MVP: cadastro/perfis, agenda, prontuário básico, auditoria e indicadores. Integrações e IA preditiva são futuras.

- Web React/TypeScript e TanStack Start em `apps/web`; dados demonstrativos em memória, login simulado.
- API NestJS em `apps/api`; healthchecks e módulos ainda sem regras de negócio.
- PostgreSQL 16; schemas por módulo e migrations em `db/`; sem tabelas clínicas.
- Compose em `infra/docker`; execução apenas local por `scripts/`, com modo dev opcional.
- CI em `.github/workflows/ci.yml`; regras obrigatórias de revisão dependem da configuração do GitHub.
- Antes de dados reais: autenticação, autorização, isolamento municipal, auditoria e privilégios restritos no banco.

Consultar `docs/estrutura-do-projeto.md`, `docs/regras-de-acesso.md` e `docs/padroes-saude-e-integracoes.md`.
Usar somente dados fictícios. Não ampliar o escopo ou adicionar serviços pagos por conveniência.
