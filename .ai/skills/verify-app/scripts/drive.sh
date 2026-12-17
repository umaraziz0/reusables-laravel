#!/usr/bin/env bash
# Run one browser drive and file its evidence.
# Usage: .ai/skills/verify-app/scripts/drive.sh <run-id> <drive-name> <snippet.php> [guest|user|superadmin]
#
# <snippet.php> holds Pest statements only (no <?php, no use, fully qualified
# classes). The role prelude runs first: it seeds roles plus the demo users
# superadmin@example.com and test@example.com (password "placeholder"), then logs
# in as the chosen role ("guest" stays logged out). Default role: superadmin.
#
# Evidence lands in tmp/verify-runs/<run-id>/ (gitignored):
#   <drive-name>.php   the exact snippet that ran (prelude included)
#   <drive-name>.json  Pest's agent-format result, including dump() output
#   *.png              every screenshot the drive took (name them <drive-name>-<step>)
# Exit code = Pest's exit code.
set -u
[ $# -ge 3 ] || { sed -n '2,15p' "$0"; exit 2; }
run_id=$1; name=$2; snippet=$3; role=${4:-superadmin}
cd "$(git rev-parse --show-toplevel)" || exit 1
[ -f "$snippet" ] || { echo "no snippet file: $snippet"; exit 2; }
# One drive at a time: mkdir is atomic, so two drives started together can't
# both pass the Pest check below. The lock is held until screenshots are filed.
mkdir -p tmp/verify-runs
lock=tmp/verify-runs/.drive.lock
mkdir "$lock" 2>/dev/null || { echo "another drive holds $lock (remove it if no drive is running)"; exit 1; }
trap 'rmdir "$lock"' EXIT
if pgrep -f 'vendor/bin/pest|artisan test' >/dev/null; then
  echo "another Pest run is in progress; it shares the testing database. Wait for it."; exit 1
fi
out="tmp/verify-runs/$run_id"; mkdir -p "$out"

case "$role" in
  guest)      login='' ;;
  user)       login='$this->actingAs(\App\Models\User::query()->where("email", \Database\Seeders\DatabaseSeeder::USER_EMAIL)->firstOrFail());' ;;
  superadmin) login='$this->actingAs(\App\Models\User::query()->where("email", \Database\Seeders\DatabaseSeeder::SUPERADMIN_EMAIL)->firstOrFail());' ;;
  *) echo "role must be guest, user or superadmin"; exit 2 ;;
esac
# Prelude: serve the built public/build even while a Vite dev server runs
# (public/hot), then seed and log in.
{
  echo '\Illuminate\Support\Facades\Vite::useHotFile(storage_path("framework/verify-no-hot"));'
  echo '$this->seed();'
  [ -n "$login" ] && echo "$login"
  cat "$snippet"
} > "$out/$name.php"

vendor/bin/pest --agent="$(cat "$out/$name.php")" > "$out/$name.json" 2>&1
code=$?

shots=tests/Browser/Screenshots
if [ -d "$shots" ]; then
  # A failed assertion saves it_verify.png; keep one per drive.
  [ -f "$shots/it_verify.png" ] && mv "$shots/it_verify.png" "$out/$name-failure.png"
  find "$shots" -type f -name '*.png' -exec mv {} "$out/" \;
  find "$shots" -type d -empty -delete 2>/dev/null || true
fi
echo "exit=$code evidence=$out"
tail -c 1500 "$out/$name.json"; echo
exit $code
