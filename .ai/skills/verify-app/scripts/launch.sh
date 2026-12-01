#!/usr/bin/env bash
# Prepare the checkout for driving: build assets, then run doctor.
# There is no server to keep alive: every drive.sh call boots its own
# in-process server (pest-plugin-browser) on 127.0.0.1:<random port>.
# Usage: .ai/skills/verify-app/scripts/launch.sh
set -eu
cd "$(git rev-parse --show-toplevel)"
here=.ai/skills/verify-app/scripts
# Drives always load public/build, even while a Vite dev server runs (drive.sh
# ignores public/hot), so build every time. .env sets APP_ENV=local, so the
# build keeps the /components preview pages. A running dev server is unaffected.
mkdir -p tmp/verify-runs
log=tmp/verify-runs/launch-build.log
vp build >"$log" 2>&1 || { tail -n 40 "$log"; echo "vp build failed; full log: $log"; exit 1; }
echo "built public/build"
"$here/doctor.sh"
