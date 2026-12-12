#!/bin/bash
# SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
# SPDX-License-Identifier: AGPL-3.0-or-later
set -euo pipefail
export PATH=/usr/bin:/bin
umask 077
cd -- "$(dirname -- "$0")"
if [[ $(id -u) == 0 || $(uname -m) != x86_64 ]]; then
  echo 'STOPP: Die Probe braucht ein normales Linux-Benutzerkonto auf x86_64.'
  exit 1
fi

release=node-v22.23.5-linux-x64
echo '1/3  Node.js und Testpaket pruefen'
echo "cdeb8670a0c81f51b4dc4ac61919f9b1ad917b304bf8221eb939570663d240f8  $release.tar.xz" | sha256sum --check --status
sha256sum --check --status probe.sha256
work=$(mktemp -d /tmp/ns-lms-probe.XXXXXXXXXX)
trap 'rm -rf -- "$work"' EXIT
tar -xJf "$release.tar.xz" -C "$work" "$release/bin/node"
cp -- probe.cjs "$work/probe.cjs"
cd -- "$work"
echo '2/3  Acht Tests mit lokal simulierter Nextcloud und echtem MCP-Kern'
env -i PATH=/usr/bin:/bin HOME="$work" TMPDIR="$work" "$work/$release/bin/node" \
  --test --test-reporter=dot ./probe.cjs
echo '3/3  Probe beendet. Temporaere Dateien werden entfernt.'
