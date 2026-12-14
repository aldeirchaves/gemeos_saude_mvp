# Gêmeos Saúde — MVP

Plataforma do Instituto Saúde Aberta para pacientes, profissionais e gestão municipal.
Frontend demonstrativo do Lovable, API NestJS inicial e PostgreSQL local. Use somente
dados fictícios: não há autenticação real nem persistência das operações das telas.

## Rodar em localhost

Pré-requisito: Docker em execução com Compose v2.20 ou superior. Não é necessário
instalar Node, Bun ou PostgreSQL no computador.

| Ação | Windows (PowerShell ou CMD) | Linux |
| --- | --- | --- |
| Subir | `scripts\subir.bat` | `sh scripts/subir.sh` |
| Desenvolver com recarga | `scripts\docker.bat dev` | `sh scripts/docker.sh dev` |
| Diagnosticar | `scripts\docker.bat doctor` | `sh scripts/docker.sh doctor` |
| Descer | `scripts\descer.bat` | `sh scripts/descer.sh` |
| Status | `scripts\docker.bat status` | `sh scripts/docker.sh status` |
| Logs | `scripts\docker.bat logs` | `sh scripts/docker.sh logs` |

Abra **http://localhost:8080** após a subida concluir. Na primeira execução, o script
cria `infra/docker/.env` com senha aleatória e baixa/constrói as imagens. Descer
preserva o banco. A web publica porta apenas em `127.0.0.1`; API e banco ficam sem
portas publicadas. Para outra porta, ajuste `WEB_PORT` no `.env` e rode subir novamente.

## Onde encontrar cada coisa

- [Estrutura do projeto e como seguir](docs/estrutura-do-projeto.md).
- [Índice da documentação](docs/README.md).
- [Operação pelos scripts e solução de problemas](docs/execucao-local.md).
- [Contexto e materiais de IA](ia/README.md).
- [Padrões de saúde e integrações](docs/padroes-saude-e-integracoes.md).
- [Guia único de commits, PR, aprovação, merge e CI/CD](docs/fluxo-de-trabalho.md).

Aplicações em `apps/`, infraestrutura em `infra/`, scripts em `scripts/`, migrations
em `db/`. Consulte `AGENTS.md` antes de contribuir. 
