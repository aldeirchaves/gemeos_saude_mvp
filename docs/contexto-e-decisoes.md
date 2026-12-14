# Gêmeos Saúde — Contexto do projeto e decisões

Atualizado em 05/12/2026.

## O projeto
- Instituto Saúde Aberta (ONG, RJ). App **Gêmeos Saúde**: plataforma que integra paciente, profissional de saúde e gestão municipal (redes pública, privada e conveniada).
- Módulos: Paciente (mobile-first: consultas, agendamentos, exames, sinais vitais, lembretes, offline), Profissional (prontuário com acesso autorizado e auditado), Gestão/prefeituras (unidades, profissionais, perfis e permissões, painéis, indicadores, IA preditiva no futuro).
- Integrações futuras: SUS, RNDS, PEC/e-SUS, CNS, laboratórios, telemedicina, assinatura e receita digital.
- Piloto: um município do estado do Rio de Janeiro.
- Equipe: Aldeir Chaves (Gerente de Projetos), Leandro Veiga e Pietra Cavalheiri (Desenvolvimento). Reunião semanal às segundas, 19h–20h.

## Decisões registradas em ata

### 23/11/2026
- Código do Lovable será extraído e evoluído em React.js (Lovable é só ponto de partida).
- CPF como chave de identificação do usuário.
- Desenvolvimento em ciclos incrementais, governança LGPD em todas as etapas.

### 30/11/2026 (arquitetura aprovada)
- MVP em 90 dias.
- Docker em todos os ambientes: local (dev), homologação e produção; HOM e PROD em servidor dedicado. Motivo: controle e baixo custo; microsserviços simulados por isolamento de contêineres.
- Frontend: React.js + TypeScript, base importada do Lovable.
- Testes automatizados obrigatórios com apoio de IA: unitários, ponta a ponta (E2E), estresse e performance.
- Deploy padronizado: schemas iniciais de banco, scripts de alteração versionados, passo a passo documentado.
- GitHub como repositório oficial (código, scripts, documentação); changelog gerado por IA.
- ClickUp para tarefas e acompanhamento.
- Próxima reunião: definição de backlog.

## Arquitetura proposta para o MVP (02/12/2026)
- Monólito modular em contêineres num servidor dedicado com Docker Compose: proxy (Caddy), web (React), api (módulos acesso, pessoas, rede, agenda, clinico, avisos, auditoria, indicadores), worker, auth (Keycloak), db (PostgreSQL 16).
- Cloudflare gratuito na frente (HTTPS, WAF básico, proteção contra ataques).
- Eventos entre módulos por fila no PostgreSQL (padrão outbox), substituível por Kafka no futuro.
- PostgreSQL: um schema por módulo, Row-Level Security por município, CPF criptografado + UUID interno, migrations SQL versionadas, backup diário fora do servidor com restauração testada.
- Disponibilidade: meta de 99,5% no piloto (servidor único); recuperação em cerca de 1 hora; 24h real na fase 2 com segundo servidor e réplica do banco.
- Custo: todo o software gratuito; única despesa provável é o servidor.
- Modelo de dados alinhado ao HL7 FHIR / RNDS; CNES e SIGTAP desde o MVP.

## Prazo
- Valem os **90 dias** da ata de 30/11/2026, contados a partir de 30/11/2026.
- As cerca de 17 semanas eram da proposta antiga (`docs/historico/proposta-resumo.md`) e não valem.

## Decisões pendentes
- Confirmar monólito modular (api + worker).
- Onde fica o servidor dedicado (máquina do Instituto, Oracle Always Free ou VPS).
- Keycloak ou login na própria api (recomendado: Keycloak).
- Linguagem da api (recomendado: TypeScript/NestJS).
- Meta de 99,5% no piloto.
- Distribuição no celular: PWA ou Capacitor (apps nas lojas).
- Município e volume do piloto, orçamento, isenção da taxa da Apple (ONG), papéis LGPD (controlador/operador).

## Ferramentas
- ClickUp: workspace "Aldeir Chaves", espaço "Gêmeos Saúde MVP".
- GitHub: repositório oficial do projeto.
- Desenvolvimento local: Docker Desktop (WSL 2) + VS Code com Claude Code.
