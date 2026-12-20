#!/bin/sh
set -eu

if [ "$#" -ne 1 ]; then
  echo 'Uso: sh scripts/docker.sh up|dev|down|status|logs|config|migrate|doctor|verificar-banco' >&2
  exit 1
fi
action=$1
case "$action" in up|dev|down|status|logs|config|migrate|doctor|verificar-banco) ;; *) echo 'Acao invalida.' >&2; exit 1 ;; esac
script_dir=$(CDPATH= cd -P "$(dirname "$0")" && pwd)
repo_root=$(dirname "$script_dir")
config_dir="$repo_root/infra/docker"
env_file="$config_dir/.env"
compose_file="$config_dir/compose.yml"

if ! command -v docker >/dev/null 2>&1; then
  echo 'Docker nao encontrado. Instale Docker com Compose v2 e inicie o daemon.' >&2
  exit 1
fi
if ! docker compose version >/dev/null 2>&1; then
  echo 'Docker Compose v2 ou superior e necessario.' >&2
  exit 1
fi

if [ ! -f "$env_file" ]; then
  if [ "$action" = doctor ] || [ "$action" = config ]; then
    env_file="$config_dir/.env.example"
  elif [ "$action" != up ] && [ "$action" != dev ]; then
    echo 'Ambiente nao preparado. Execute subir.sh primeiro.' >&2
    exit 1
  else
  umask 077
  password=$(od -An -N24 -tx1 /dev/urandom | tr -d ' \n')
  if [ "${#password}" -ne 48 ]; then echo 'Falha ao gerar senha local.' >&2; exit 1; fi
  env_temp=$(mktemp "$config_dir/.env.XXXXXX")
  trap 'rm -f "$env_temp"' 0
  trap 'exit 1' INT TERM
  sed "s/troque-esta-senha-ficticia/$password/" "$config_dir/.env.example" > "$env_temp"
  # Link atomico: nao sobrescreve .env caso outro processo tenha criado o arquivo.
  if ! ln "$env_temp" "$env_file"; then echo 'Configuracao ja criada por outra execucao; tente novamente.' >&2; exit 1; fi
  rm -f "$env_temp"
  trap - 0 INT TERM
  echo 'Configuracao local criada em infra/docker/.env; senha nao exibida.'
  fi
fi

compose() {
  if [ "$action" = dev ]; then
    docker compose --env-file "$env_file" -f "$compose_file" -f "$config_dir/compose.dev.yml" "$@"
  else
    docker compose --env-file "$env_file" -f "$compose_file" "$@"
  fi
}
compose config --quiet
case "$action" in
  doctor|up|dev)
    if ! docker info --format '{{.ServerVersion}}' >/dev/null 2>&1; then
      echo 'Docker indisponivel. Inicie o daemon e confira as permissoes.' >&2
      exit 1
    fi
    # Filtrar em memória: config --environment inclui segredos e não deve ser impresso.
    port=$(compose config --environment | awk -F= '$1 == "WEB_PORT" {print $2; exit}')
    port=${port:-8080}
    case "$port" in *[!0-9]*|'') echo 'WEB_PORT invalida.' >&2; exit 1 ;; esac
    own_web=$(docker ps -q --filter 'label=com.docker.compose.project=gemeos-saude' --filter 'label=com.docker.compose.service=web' --filter "publish=$port")
    if [ -z "$own_web" ]; then
      # /proc é padrão no Linux; não exige Python, Node ou instalação de ferramentas.
      if [ -r /proc/net/tcp ]; then
        port_hex=$(printf '%04X' "$port")
        occupied=$(awk -v p="$port_hex" '$4 == "0A" {split($2,a,":"); if (toupper(a[2]) == p) print "busy"}' /proc/net/tcp /proc/net/tcp6 2>/dev/null || true)
        if [ -n "$occupied" ]; then echo "Porta local $port ocupada. Ajuste WEB_PORT em infra/docker/.env." >&2; exit 1; fi
      else
        echo 'Aviso: verificacao de porta requer /proc no Linux; a subida confirmara disponibilidade.'
      fi
    fi
    if [ "$action" = doctor ]; then echo "Docker e Compose acessiveis; configuracao valida; porta alvo $port."; exit 0; fi
    ;;
esac
case "$action" in
  up)      set -- up -d --build --wait --wait-timeout 180 ;;
  dev)     set -- up -d --build --wait --wait-timeout 180 ;;
  down)    set -- down ;;
  status)  set -- ps -a ;;
  logs)    set -- logs --tail 80 ;;
  config)  set -- config --quiet ;;
  migrate) set -- run --rm migrate ;;
  verificar-banco) set -- exec -T db sh -c 'psql -X -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' ;;
esac
if [ "$action" = verificar-banco ]; then
  # Somente leitura: envia o SQL ao psql do contêiner db.
  if ! compose "$@" < "$script_dir/sql/verificar-autocadastro.sql"; then echo 'Verificacao falhou.' >&2; exit 1; fi
  exit 0
fi
if ! compose "$@"; then
  echo 'Operacao falhou. Confira o Docker e execute sh scripts/docker.sh logs. Containers parciais podem permanecer; use descer.sh para parar.' >&2
  exit 1
fi
case "$action" in
  up|dev) echo 'Ambiente pronto. Abra http://localhost:8080 (ou WEB_PORT de infra/docker/.env).' ;;
  down) echo 'Containers removidos. Banco local preservado.' ;;
esac
