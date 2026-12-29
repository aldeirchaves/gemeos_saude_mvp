# Contexto do projeto

Gêmeos Saúde, Instituto Saúde Aberta: plataforma para pacientes, profissionais e gestão municipal.
MVP: cadastro/perfis, agenda, prontuário básico, auditoria e indicadores. Integrações e IA preditiva são futuras.

- Web React/TypeScript e TanStack Start em `apps/web`; login CPF/senha e perfil de paciente integrados; demais telas demonstrativas.
- API NestJS em `apps/api`; healthchecks, autocadastro, perfil, login e recuperação local de senha.
- PostgreSQL 16; schemas por módulo e migrations em `db/`; identidade, credencial, sessão, recuperação e auditoria; sem tabelas clínicas.
- Compose em `infra/docker`; execução apenas local por `scripts/`, com modo dev opcional.
- CI em `.github/workflows/ci.yml`; regras obrigatórias de revisão dependem da configuração do GitHub.
- Antes de dados reais: revisar autenticação, entrega/verificação de e-mail, autorização, isolamento municipal, auditoria e privilégios restritos no banco.

Consultar `docs/estrutura-do-projeto.md`, `docs/regras-de-acesso.md` e `docs/padroes-saude-e-integracoes.md`.
Usar somente dados fictícios. Não ampliar o escopo ou adicionar serviços pagos por conveniência.
