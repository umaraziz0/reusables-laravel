#!/usr/bin/env bash
# Scans the staged diff for secrets. Needs betterleaks 2.x on PATH.
# https://github.com/betterleaks/betterleaks/blob/main/docs/scanning.md#caller-supplied-patches
set -euo pipefail

git diff --cached --no-ext-diff --no-textconv --no-color --src-prefix=a/ --dst-prefix=b/ |
  betterleaks stdin --git-diff --redact --no-banner --config .betterleaks.toml
