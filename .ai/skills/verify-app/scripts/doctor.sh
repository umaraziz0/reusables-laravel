#!/usr/bin/env bash
# Read-only health check: is this checkout worth driving?
# Usage: .ai/skills/verify-app/scripts/doctor.sh
# Exit 0 = healthy, 1 = blocked. Prints one line per check.
set -u
cd "$(git rev-parse --show-toplevel)" || exit 1
fail=0
ok()   { printf 'ok    %s\n' "$1"; }
warn() { printf 'warn  %s\n' "$1"; }
bad()  { printf 'FAIL  %s\n' "$1"; fail=1; }

php artisan --version >/dev/null 2>&1 && ok "php artisan runs ($(php artisan --version))" || bad "php artisan does not run"

db=$(sed -n 's/.*<env name="DB_DATABASE" value="\([^"]*\)".*/\1/p' phpunit.xml | head -1)
if [ -z "$db" ]; then
  bad "no DB_DATABASE env in phpunit.xml"
elif DB_CONNECTION=pgsql DB_DATABASE="$db" php artisan db:show --json >/dev/null 2>&1; then
  ok "testing database $db reachable"
else
  bad "testing database $db unreachable (is Postgres.app running on 127.0.0.1:5432?)"
fi

[ -x node_modules/.bin/playwright ] && ok "playwright installed" || bad "playwright missing: run vp install"

[ -f public/hot ] && warn "a Vite dev server is running ($(cat public/hot)); drives ignore it and load public/build"
{
  m=public/build/manifest.json
  if [ ! -f "$m" ]; then
    bad "no $m: run scripts/launch.sh"
  else
    newest=$(find resources/js resources/css -type f -newer "$m" \
      -not -path 'resources/js/actions/*' -not -path 'resources/js/routes/*' -not -path 'resources/js/wayfinder/*' \
      -not -name '*.test.ts' 2>/dev/null | head -1)
    [ -z "$newest" ] && ok "built assets newer than sources" || bad "built assets are stale ($newest changed after build): run scripts/launch.sh"
    if grep -q 'resources/js/pages/components/' "$m"; then
      ok "build includes /components preview pages"
    else
      bad "build has no /components pages (built with APP_ENV=production): run scripts/launch.sh"
    fi
  fi
}

others=$(pgrep -f 'vendor/bin/pest|artisan test' | grep -v "^$$\$" || true)
[ -z "$others" ] && ok "no other Pest run in progress" || bad "another Pest run is in progress (pids: $(echo $others)); it shares the testing database"

if [ -d tmp/verify-runs/.drive.lock ]; then
  [ -z "$others" ] && bad "stale drive lock tmp/verify-runs/.drive.lock with no Pest running: rmdir it" || ok "a drive holds tmp/verify-runs/.drive.lock"
else
  ok "no drive lock held"
fi

[ -d tests/Browser/Screenshots ] && warn "tests/Browser/Screenshots has leftovers: run scripts/cleanup.sh <run-id>" || ok "no leftover screenshots"

exit $fail
