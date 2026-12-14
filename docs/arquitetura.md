# Gêmeos Saúde — Arquitetura do MVP

> **Proposta de 02/12/2026, aguardando confirmação da equipe.**

## O que já está decidido (ata de 30/11/2026)
- Docker em todos os ambientes: local (desenvolvimento), homologação e produção.
- Homologação e produção em servidor dedicado, por controle e baixo custo; microsserviços simulados por isolamento de contêineres.
- Frontend em React.js + TypeScript, com base importada do Lovable.

Tudo o que vem abaixo é proposta.

## Visão geral
Monólito modular em contêineres, num servidor dedicado com Docker Compose.

```
Internet → Cloudflare → proxy ─┬→ web
                               └→ api ──→ db
                        auth (login)    worker (tarefas em segundo plano)
```

Na frente do servidor, o Cloudflare gratuito (HTTPS, WAF básico, proteção contra ataques).

## Contêineres
| Contêiner | Função |
|---|---|
| `proxy` | Caddy: HTTPS e porta de entrada única. Único contêiner que expõe portas |
| `web` | Frontend React + TypeScript |
| `api` | Monólito modular com os módulos de negócio |
| `worker` | Tarefas em segundo plano: lembretes, e-mails, relatórios |
| `auth` | Keycloak: login, MFA, perfis **[PENDENTE: confirmar]** |
| `db` | PostgreSQL 16, sem porta exposta |

## Módulos da `api`
`acesso`, `pessoas`, `rede`, `agenda`, `clinico`, `avisos`, `auditoria`, `indicadores`.

- Cada módulo é isolado, como um futuro microsserviço.
- Cada módulo tem seu próprio schema no PostgreSQL e só acessa as próprias tabelas.
- Comunicação por interfaces públicas ou eventos, nunca lendo tabelas de outro módulo.
- Eventos em fila no PostgreSQL (padrão outbox), substituível por Kafka no futuro.

## Dados
- PostgreSQL 16, um schema por módulo.
- Row-Level Security por município.
- CPF criptografado, com hash para busca; chave primária interna em UUID.
- Migrations SQL versionadas.
- Backup diário fora do servidor, com restauração testada.
- Modelo de dados alinhado ao HL7 FHIR / RNDS; CNES e SIGTAP desde o MVP.

As regras de acesso estão em [regras-de-acesso.md](regras-de-acesso.md); as de dados
e privacidade, nas [regras compartilhadas](../ia/agents/regras-do-projeto.md).

## Disponibilidade
- Meta de 99,5% no piloto (servidor único) **[PENDENTE: confirmar]**.
- Recuperação em cerca de 1 hora.
- 24h real na fase 2, com segundo servidor e réplica do banco.

## Custo
Todo o software é gratuito; a única despesa provável é o servidor.

## Pendências
- Confirmar o monólito modular (`api` + `worker`).
- Onde fica o servidor dedicado (máquina do Instituto, Oracle Always Free ou VPS).
- Keycloak ou login na própria `api` (recomendado: Keycloak).
- Linguagem da `api` (recomendado: TypeScript/NestJS).
- Meta de 99,5% no piloto.
- Distribuição no celular: PWA ou Capacitor (apps nas lojas).

A lista completa está em `contexto-e-decisoes.md`.
