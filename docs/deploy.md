# Subir o ambiente local do zero

Ambiente **local de desenvolvimento**. Não use estes passos em homologação ou produção, e nunca
conecte o ambiente local a um banco de homologação ou produção.

## Pré-requisitos
- Docker Desktop (WSL 2 no Windows) com Docker Compose v2.
- Git.

## Passo a passo
1. Clone o repositório e entre na branch de trabalho:
   ```
   git clone <url-do-repositorio>
   cd gemeos-saude-ong
   ```
2. Crie o seu `.env` a partir do exemplo (o `.env` **nunca** é versionado):
   ```
   cp .env.example .env
   ```
   Troque `POSTGRES_PASSWORD` por uma senha sua. Os demais valores servem como estão.
3. Suba tudo com um comando:
   ```
   docker compose up -d --build
   ```
   A ordem é automática: `db` → `migrate` (aplica `db/migrations` e o `db/seed`) → `api` → `web`.
4. Confira:
   ```
   docker compose ps -a
   ```
   Esperado: `db`, `api` e `web` como `healthy`; `migrate` como `Exited (0)` (é uma tarefa que roda e termina).

## Verificação
- Web: http://127.0.0.1:8080 (a porta vem de `WEB_PORT`).
- Healthcheck da api (a api não publica porta; teste de dentro da rede):
  ```
  docker compose exec api wget -qO- http://127.0.0.1:3000/health      # {"status":"ok"}
  docker compose exec api wget -qO- http://127.0.0.1:3000/health/db   # {"status":"ok","db":"ok"}
  ```
- Schemas por módulo:
  ```
  docker compose exec db psql -U gemeos_dev -d gemeos_dev -c "\dn"
  ```
  (use o `POSTGRES_USER`/`POSTGRES_DB` do seu `.env`).

## Portas e rede
- Só o `web` publica porta, e apenas em `127.0.0.1`.
- `api` e `db` ficam na rede interna `interna`, sem porta para fora.
- Imagens com versão fixa, contêineres sem root (`node`/`postgres`) e com limite de memória.

## Migrations e seed
- Migrations em `db/migrations/V###__descricao.sql`, aplicadas em ordem, cada uma uma única vez
  (controle em `public.schema_migrations`). Toda mudança de estrutura é uma nova migration; nunca altere o banco à mão.
- Reaplicar após criar uma migration: `docker compose run --rm migrate`.
- Seed em `db/seed/`: somente dados **fictícios**, aplicado se `APLICAR_SEED=true`.

## Testes da api
```
cd apps/api && npm ci && npm test
```

## Parar e limpar
```
docker compose down        # para, mantém o banco local
docker compose down -v     # para e apaga o volume do banco LOCAL (dados fictícios)
```

## Problemas comuns
- `defina no .env`: faltou criar o `.env` (passo 2).
- Porta 8080 ocupada: mude `WEB_PORT` no `.env`.
- Erro de conexão com o Docker: abra o Docker Desktop e aguarde iniciar.

## Fora do escopo desta etapa
`proxy` (Caddy), `worker`, `auth` (Keycloak), RLS, tabelas de negócio, CI/CD e deploy de homologação/produção.
