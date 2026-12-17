#!/usr/bin/env bash
# Setup script for the Claude Code cloud environment.
#
# Paste this file into the environment's "Setup script" field, and paste it again
# after changing it: the cloud does not read it from the repository. It runs as
# root on Ubuntu 24.04, and its result is cached, so it only installs tools and
# warms caches. Per-session work belongs in session-start.sh.
#
# Needs network access "Limited" with package managers allowed, plus
# cdn.playwright.dev under "Allowed domains".

set -euo pipefail

PHP_VERSION=8.6
NODE_MAJOR=26
PNPM_VERSION=12.29.0
# Pinned develop commits: the releases (phpredis 6.3.0, pcov 1.0.12) do not work on PHP 8.6.
PHPREDIS_COMMIT=4b2f460a81916fcca2323c10296f73eaff7e90e3
PCOV_COMMIT=3795c08561d69ca7f55f693492de59a65a6a182d
# Same version as .github/workflows/security.yml. 2.x has no --pre-commit flag, which lefthook.yml uses.
BETTERLEAKS_VERSION=1.4.0
BETTERLEAKS_SHA256=e2cb2b909baf64f48abaf2487c1a5874751196bd9d715e4fd68f7f94b0fbf601
PPA_FINGERPRINT=B8DC7E53946656EFBCE4C1DD71DAEAAB4AD4CAB6
REPOSITORY=https://github.com/umaraziz0/reusables-laravel.git

export DEBIAN_FRONTEND=noninteractive
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

fetch() {
  curl -fsSL --retry 3 --connect-timeout 20 "$@"
}

install_php() {
  fetch "https://keyserver.ubuntu.com/pks/lookup?op=get&options=mr&search=0x$PPA_FINGERPRINT" \
    -o /etc/apt/keyrings/ondrej-php.asc
  # Plain http: ppa.launchpad.net has no https, and apt verifies the signature.
  echo "deb [signed-by=/etc/apt/keyrings/ondrej-php.asc] http://ppa.launchpad.net/ondrej/php/ubuntu noble main" \
    >/etc/apt/sources.list.d/ondrej-php.list

  # An unrelated preinstalled source that the network policy blocks must not stop us.
  apt-get update -qq || true
  apt-get install -y -qq --no-install-recommends \
    "php$PHP_VERSION"-{cli,bcmath,curl,dev,gd,gmp,intl,mbstring,pgsql,readline,sqlite3,xml,zip} \
    build-essential unzip >/dev/null

  for tool in php phpize php-config; do
    update-alternatives --set "$tool" "/usr/bin/$tool$PHP_VERSION"
  done

  # The PPA has no redis or pcov packages for PHP 8.6 yet.
  build_extension redis "phpredis/phpredis/tar.gz/$PHPREDIS_COMMIT"
  build_extension pcov "krakjoe/pcov/tar.gz/$PCOV_COMMIT"
}

build_extension() {
  local name=$1 source=$2
  mkdir -p "$work/$name"
  fetch "https://codeload.github.com/$source" | tar -xz -C "$work/$name" --strip-components=1
  (
    cd "$work/$name"
    "phpize$PHP_VERSION"
    ./configure --with-php-config="/usr/bin/php-config$PHP_VERSION"
    make -j"$(nproc)"
    make install
  ) >"$work/$name.log" 2>&1 || {
    tail -40 "$work/$name.log"
    return 1
  }
  echo "extension=$name.so" >"/etc/php/$PHP_VERSION/mods-available/$name.ini"
  phpenmod -v "$PHP_VERSION" "$name"
}

install_node() {
  local base="https://nodejs.org/dist/latest-v$NODE_MAJOR.x" archive
  fetch "$base/SHASUMS256.txt" -o "$work/node.sums"
  archive=$(awk '/linux-x64.tar.gz$/ { print $2 }' "$work/node.sums")
  fetch "$base/$archive" -o "$work/$archive"
  (cd "$work" && grep " $archive\$" node.sums | sha256sum -c --quiet -)

  rm -rf "/opt/node$NODE_MAJOR"
  mkdir -p "/opt/node$NODE_MAJOR"
  tar -xzf "$work/$archive" -C "/opt/node$NODE_MAJOR" --strip-components=1
  PATH="/opt/node$NODE_MAJOR/bin:$PATH" npm install -g --silent "pnpm@$PNPM_VERSION"
}

# The pre-commit hook needs betterleaks on PATH.
install_betterleaks() {
  local archive="betterleaks_${BETTERLEAKS_VERSION}_linux_x64.tar.gz"
  fetch "https://github.com/betterleaks/betterleaks/releases/download/v$BETTERLEAKS_VERSION/$archive" \
    -o "$work/$archive"
  echo "$BETTERLEAKS_SHA256  $work/$archive" | sha256sum -c --quiet -
  tar -xzf "$work/$archive" -C /usr/local/bin betterleaks
}

# Same passwordless local login that .env.example and .env.testing expect.
configure_postgres() {
  local hba
  for hba in /etc/postgresql/*/main/pg_hba.conf; do
    sed -i -E 's/^(host\s+all\s+all\s+(127\.0\.0\.1\/32|::1\/128)\s+)\S+/\1trust/' "$hba"
  done
}

# Download dependencies once so that each session installs from the local caches.
warm_caches() {
  export PATH="/opt/node$NODE_MAJOR/bin:$PATH" COMPOSER_ALLOW_SUPERUSER=1
  git clone -q --depth 1 "$REPOSITORY" "$work/app"
  cd "$work/app"
  composer install -q --no-interaction --no-scripts --prefer-dist &
  local composer_pid=$!
  pnpm install --frozen-lockfile --ignore-scripts --silent
  # Headless shell only, as in CI. --with-deps adds the system libraries.
  pnpm exec playwright install --with-deps --only-shell chromium >/dev/null
  wait "$composer_pid"
}

install_node &
node_pid=$!
install_betterleaks &
betterleaks_pid=$!
install_php
configure_postgres
wait "$node_pid"
wait "$betterleaks_pid"

# Only a speed-up: sessions install whatever is missing.
(warm_caches) || echo "Cache warm-up failed; the first session will be slower."

php -v | head -1
"/opt/node$NODE_MAJOR/bin/node" -v
