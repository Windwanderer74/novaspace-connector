// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { dirname, join, posix } from "node:path";

export class RuntimeIssue extends Error {}

const archive = "node-v22.23.5-linux-x64.tar.xz";
const expected = "cdeb8670a0c81f51b4dc4ac61919f9b1ad917b304bf8221eb939570663d240f8";
const bytes = 31062912;
type Run = (args:string[], message:string) => Promise<Buffer>;

// Fixed script only. No shell is built from user settings or model inputs.
const provision = String.raw`set -eu
umask 077
export PATH=/usr/bin:/bin
unset TAR_OPTIONS XZ_OPT XZ_DEFAULTS
uid=$(id -u)
[ "$uid" != "0" ] && [ "$(uname -m)" = x86_64 ] || exit 1
case "$HOME" in /*) ;; *) exit 1 ;; esac
for cmd in tar xz sha256sum stat mktemp; do command -v "$cmd" >/dev/null || exit 1; done
private() {
  [ ! -L "$1" ] && [ -d "$1" ] && [ "$(stat -c '%u:%a' "$1")" = "$uid:700" ]
}
verify() {
  [ ! -L "$1" ] && [ -f "$1" ] && [ "$(stat -c '%u:%a:%h' "$1")" = "$uid:700:1" ] &&
  [ "$(sha256sum < "$1" | cut -d ' ' -f1)" = 2f822d544601dfff107f57d945b649d15c5bf6302595735a6bd9cdc7ee9669bd ]
}
base="$HOME/.novaspace-lms-runtime"
dest="$base/node-v22.23.5-linux-x64"
if [ -e "$base" ] || [ -L "$base" ]; then private "$base" || exit 1; fi
if [ ! -e "$dest" ] && [ ! -L "$dest" ]; then
  if [ "$#" = 0 ]; then printf 'MISSING\n'; exit 0; fi
  [ "$#" = 1 ] && [ -f "$1" ] || exit 1
  if [ ! -d "$base" ]; then mkdir -m 700 "$base"; fi
  private "$base" || exit 1
  work=$(mktemp -d "$base/.install.XXXXXXXX")
  trap 'rm -rf -- "$work"' EXIT
  cp -- "$1" "$work/node.tar.xz"
  [ "$(sha256sum < "$work/node.tar.xz" | cut -d ' ' -f1)" = cdeb8670a0c81f51b4dc4ac61919f9b1ad917b304bf8221eb939570663d240f8 ] || exit 1
  tar -xJf "$work/node.tar.xz" -C "$work" --no-same-owner --no-same-permissions \
    node-v22.23.5-linux-x64/bin/node node-v22.23.5-linux-x64/LICENSE
  part="$work/node-v22.23.5-linux-x64"
  chmod 700 "$part" "$part/bin" "$part/bin/node"
  verify "$part/bin/node" || exit 1
  [ "$("$part/bin/node" --version)" = "v22.23.5" ] || exit 1
  mv -Tn -- "$part" "$dest"
fi
private "$dest" && private "$dest/bin" && verify "$dest/bin/node" || exit 1
printf '%s\n' "$dest/bin/node"
`;

async function download(signal: AbortSignal) {
  const hint = "Der geprüfte Node-Download von nodejs.org ist fehlgeschlagen. Prüfe den Internetzugang oder gib deine eigene Node-Datei in WSL an.";
  try {
    const response = await fetch("https://nodejs.org/dist/v22.23.5/" + archive, {
      signal:AbortSignal.any([signal, AbortSignal.timeout(120000)]), redirect:"error", credentials:"omit",
    });
    if (response.status !== 200 || !response.body) {
      await response.body?.cancel();
      throw new Error();
    }
    const parts:Uint8Array[] = [];
    let length = 0;
    for await (const chunk of response.body) {
      if ((length += chunk.length) > bytes) throw new Error();
      parts.push(chunk);
    }
    const buffer = Buffer.concat(parts);
    if (length !== bytes || createHash("sha256").update(buffer).digest("hex") !== expected) throw new Error();
    return buffer;
  } catch {
    signal.throwIfAborted();
    throw new RuntimeIssue(hint);
  }
}

// Called only when the optional WSL setting is enabled. A read can never install software.
export async function managedNode(file:string, path:string, flags:string[], allowInstall:boolean, signal:AbortSignal, run:Run) {
  const local = dirname(file), linux = posix.dirname(path);
  const script = "runtime.sh";
  await writeFile(join(local,script),provision,{mode:0o600,flag:"wx"});
  const args = [...flags,"/bin/sh",posix.join(linux,script)];
  const hint = "Die lokale Node-Laufzeit benötigt WSL auf x64 mit tar, xz, einem normalen Linux-Konto und einem intakten Laufzeitordner. Vorhandene Dateien bleiben erhalten.";
  let result = (await run(args,hint)).toString().trimEnd();
  if (result === "MISSING") {
    if (!allowInstall) throw new RuntimeIssue("Öffne zuerst die Einrichtung im Browser, um Node.js im WSL-Konto bereitzustellen.");
    const body = await download(signal);
    signal.throwIfAborted();
    await writeFile(join(local,archive),body,{mode:0o600,flag:"wx"});
    result = (await run([...args,posix.join(linux,archive)],hint)).toString().trimEnd();
  }
  if (!result.endsWith("/.novaspace-lms-runtime/node-v22.23.5-linux-x64/bin/node")) throw new RuntimeIssue(hint);
  return result;
}
