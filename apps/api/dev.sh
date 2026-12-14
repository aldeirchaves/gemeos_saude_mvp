#!/bin/sh
set -eu
npm run build
./node_modules/.bin/tsc -p tsconfig.build.json --watch --preserveWatchOutput &
compiler_pid=$!
node --watch dist/main.js &
server_pid=$!
cleanup() { kill "$compiler_pid" "$server_pid" 2>/dev/null || true; }
trap cleanup 0
trap 'exit 0' INT TERM
wait "$server_pid"
