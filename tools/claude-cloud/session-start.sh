#!/usr/bin/env bash
# SessionStart hook: prepares the app in a Claude Code cloud session.
# Does nothing on a local machine. See setup.sh for the tools it relies on.

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

set -euo pipefail
cd "${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel)}"

log=/tmp/claude-session-start.log
# Claude reads this hook's stdout, so send command output to the log instead.
exec 3>&1 >"$log" 2>&1
trap 'echo "Session setup failed at line $LINENO. Read $log, fix the cause, then run: bash tools/claude-cloud/session-start.sh" >&3' ERR

export PATH="/opt/node26/bin:$PWD/node_modules/.bin:$PATH" COMPOSER_ALLOW_SUPERUSER=1
if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
  {
    echo "export PATH=\"/opt/node26/bin:$PWD/node_modules/.bin:\$PATH\""
    echo "export COMPOSER_ALLOW_SUPERUSER=1"
  } >>"$CLAUDE_ENV_FILE"
fi

# Processes do not survive the environment cache or a paused VM.
service postgresql start
# Not `service redis-server start`: it can report success without starting.
redis-cli ping || redis-server --daemonize yes --save '' --dir /tmp
timeout 30 bash -c 'until pg_isready -q -h 127.0.0.1; do sleep 0.5; done'

for database in reusables_laravel reusables_laravel_testing; do
  exists=$(psql -h 127.0.0.1 -U postgres -tAc "SELECT 1 FROM pg_database WHERE datname = '$database'")
  if [ "$exists" != 1 ]; then
    createdb -h 127.0.0.1 -U postgres "$database"
  fi
done

composer install --no-interaction --prefer-dist --no-progress &
composer_pid=$!
pnpm install --frozen-lockfile
wait "$composer_pid"

if [ ! -f .env ]; then
  cp .env.example .env
  php artisan key:generate --no-interaction
  php artisan storage:link --no-interaction
fi
php artisan migrate --force --no-interaction
php artisan migrate --env=testing --force --no-interaction

lefthook install

# Feature and browser tests need the Vite manifest.
if [ ! -f public/build/manifest.json ]; then
  pnpm run build
fi

# Agent skills are not in Git. A failure here must not block the session.
if [ ! -d .claude/skills ]; then
  # boost:update drops the Herd section from AGENTS.md on a machine without Herd.
  cp AGENTS.md /tmp/AGENTS.md
  php artisan boost:update --no-interaction || true
  cp /tmp/AGENTS.md AGENTS.md
  skills experimental_install --frozen-lockfile -a claude-code || true
fi

cat >&3 <<'CONTEXT'
Cloud session is ready: PHP 8.6, Node 26, Postgres and Redis are running, dependencies are installed, both databases are migrated and frontend assets are built.
- There is no Herd here, so `reusables-laravel.test` does not resolve. Use Pest (including browser tests) to check behavior.
- `vp` is the project's local binary, which has no `vp env`.
- `gh pr` and `gh issue` fail with 403 because GraphQL is blocked. Use REST: `gh api repos/umaraziz0/reusables-laravel/issues/<n>` to read an issue, and `gh api repos/umaraziz0/reusables-laravel/pulls -f title=... -f head=<branch> -f base=<base branch> -F body=@<file>` to open a PR.
- Every PR needs a changeset; see AGENTS.md.
CONTEXT
