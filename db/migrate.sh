#!/bin/sh
# Aplica db/migrations/*.sql em ordem, uma única vez cada. Usa as variáveis PG* do ambiente.
set -eu
psql -v ON_ERROR_STOP=1 -q -c "CREATE TABLE IF NOT EXISTS public.schema_migrations (versao text PRIMARY KEY, aplicada_em timestamptz NOT NULL DEFAULT now())"
for f in /db/migrations/*.sql; do
  v=$(basename "$f")
  ja=$(psql -tA -v ON_ERROR_STOP=1 -c "SELECT 1 FROM public.schema_migrations WHERE versao='$v'")
  if [ -z "$ja" ]; then
    echo "aplicando $v"
    psql -v ON_ERROR_STOP=1 -q --single-transaction -f "$f" -c "INSERT INTO public.schema_migrations(versao) VALUES ('$v')"
  else
    echo "ja aplicada $v"
  fi
done
if [ "${APLICAR_SEED:-false}" = "true" ]; then
  for f in /db/seed/*.sql; do echo "seed $(basename "$f")"; psql -v ON_ERROR_STOP=1 -q -f "$f"; done
fi
