#!/usr/bin/env bash
# Tear down what a run left behind. Keeps the evidence.
# Usage: .ai/skills/verify-reusables-laravel/scripts/cleanup.sh <run-id>
# - moves stray screenshots (e.g. it_verify.png from a failed drive) into
#   tmp/verify-runs/<run-id>/leftovers/ instead of deleting them;
# - removes the empty tests/Browser/Screenshots directory.
# Drives run in the foreground and Pest tears down its own server and browser,
# so there is no process to kill. Never kill php, node or playwright by name.
set -eu
[ $# -eq 1 ] || { sed -n '2,8p' "$0"; exit 2; }
cd "$(git rev-parse --show-toplevel)"
out="tmp/verify-runs/$1"; shots=tests/Browser/Screenshots
if [ -d "$shots" ]; then
  if [ -n "$(find "$shots" -type f | head -1)" ]; then
    mkdir -p "$out/leftovers"
    find "$shots" -type f -exec mv {} "$out/leftovers/" \;
  fi
  find "$shots" -type d -empty -delete
fi
git status --short --untracked-files=all tests/Browser | grep . && echo "unexpected changes under tests/Browser" || echo "tests/Browser clean"
echo "evidence kept at $out:"; ls "$out" 2>/dev/null || echo "(none)"
