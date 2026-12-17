#!/usr/bin/env bash
# Serve the app on its own seeded database, to call the API like a real client.
# Usage: .ai/skills/verify-app/scripts/api-server.sh up [port] | env | sql "<query>" | down
#   up    create <database>_verify, migrate and seed it, serve http://127.0.0.1:<port>/api
#   env   print the variables that point artisan at the verify database
#   sql   run one query on the verify database with psql
#   down  stop the server and drop the verify database
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

runs=tmp/verify-runs
state=$runs/.api-server
mkdir -p "$runs"

find_psql() {
  command -v psql && return
  ls -d /Applications/Postgres.app/Contents/Versions/latest/bin/psql \
    /opt/homebrew/opt/libpq/bin/psql /usr/local/opt/libpq/bin/psql \
    /Users/Shared/DBngin/postgresql/*/bin/psql 2>/dev/null | tail -1
}
psql_bin=${PSQL:-$(find_psql || true)}
[ -n "$psql_bin" ] || { echo "psql not found: install it, or set PSQL=/path/to/psql" >&2; exit 1; }

# Credentials come from the app's config, so .env is never read here.
# Booted with plain php, not tinker, which drops empty lines and control characters. Fields are
# split on the unit separator, so an empty password survives.
IFS=$'\x1f' read -r host port user pass base < <(
  php -r 'require "vendor/autoload.php"; $app = require "bootstrap/app.php";
    $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
    $c = $app["config"]["database.connections.pgsql"];
    echo implode("\x1f", [$c["host"], $c["port"], $c["username"], $c["password"] ?? "", $c["database"]]), PHP_EOL;'
) || true
[ -n "${base:-}" ] || { echo "could not read the pgsql connection from the app's config" >&2; exit 1; }
db="${base}_verify"
export PGPASSWORD="$pass"
pg() { "$psql_bin" -h "$host" -p "$port" -U "$user" -v ON_ERROR_STOP=1 -qtA "$@"; }

# Artisan commands (a token, a tinker state edit) need these to reach the verify database.
artisan_env=("DB_DATABASE=$db" CACHE_PREFIX=verify-api-)

case "${1:-}" in
  up)
    [ ! -f "$state" ] || { echo "already up ($(cat "$state")): run down first" >&2; exit 1; }
    server_port=${2:-8765}
    pg -d postgres -c "DROP DATABASE IF EXISTS \"$db\" WITH (FORCE)" -c "CREATE DATABASE \"$db\""
    env "${artisan_env[@]}" php artisan migrate --seed --force --no-interaction > "$runs/api-server-migrate.log" 2>&1 \
      || { echo "migrate --seed failed: $runs/api-server-migrate.log" >&2; pg -d postgres -c "DROP DATABASE \"$db\" WITH (FORCE)"; exit 1; }

    # staging, so that the IP whitelist runs as it does on a server. It skips local.
    (cd public && exec env "${artisan_env[@]}" APP_ENV=staging APP_DEBUG=false API_ALLOWED_IPS=127.0.0.1 \
      php -S "127.0.0.1:$server_port" ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php \
      > "../$runs/api-server.log" 2>&1) &
    echo "pid=$! port=$server_port db=$db" > "$state"

    for _ in $(seq 1 40); do
      curl -s -o /dev/null "http://127.0.0.1:$server_port/up" && break
      sleep 0.25
    done
    echo "API:     http://127.0.0.1:$server_port/api"
    echo "Artisan: env ${artisan_env[*]} php artisan ..."
    echo "Log:     $runs/api-server.log"
    ;;
  env)
    echo "${artisan_env[*]}"
    ;;
  sql)
    pg -d "$db" -c "${2:?usage: api-server.sh sql \"<query>\"}"
    ;;
  down)
    if [ -f "$state" ]; then
      pid=$(sed -n 's/.*pid=\([0-9]*\).*/\1/p' "$state")
      [ -n "$pid" ] && kill "$pid" 2>/dev/null || true
      rm -f "$state"
    fi
    pg -d postgres -c "DROP DATABASE IF EXISTS \"$db\" WITH (FORCE)"
    echo "stopped, and dropped $db"
    ;;
  *)
    sed -n '2,7p' "$0" >&2
    exit 1
    ;;
esac
