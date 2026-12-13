// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, win32 } from "node:path";
import { promisify } from "node:util";
import { core } from "./core.generated";
import { managedNode, RuntimeIssue } from "./runtime";
export { RuntimeIssue };

const digest = "fc2c18f312737c871a3be6d89cf196ff6fec429e67188893286db26bc1936d74";

export function absolutePath(path: string) {
  return path.startsWith("/") && path.length <= 2048 &&
    !/[\\\x00-\x1f\x7f]/.test(path) &&
    path.slice(1).split("/").every(p => p.trim() && p !== "." && p !== "..");
}

export function wslArgs(distribution: string) {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(distribution)) {
    throw new Error("Namen der WSL-Distribution prüfen.");
  }
  return ["--distribution", distribution, "--exec"];
}

export function wslNode(value: string) {
  if (!value) return "node";
  if (!absolutePath(value) || !value.endsWith("/node")) {
    throw new RuntimeIssue("Absoluten Linux-Pfad zur Node.js-Datei prüfen.");
  }
  return value;
}

export function checkNode(version: string) {
  const match = /^v?(\d+)\.(\d+)\.\d+$/.exec(version);
  if (!match || +match[1] < 22 || (+match[1] === 22 && +match[2] < 13)) {
    throw new RuntimeIssue("Die Leseprobe braucht Node.js ab 22.13 in der Linux-Umgebung.");
  }
}

export function selectDistribution(raw: Buffer, selected: string) {
  const output = raw.toString(raw.includes(0) ? "utf16le" : "utf8").replace(/^\uFEFF/, "");
  const names = output.split(/\r?\n/).map(x => x.trim()).filter(x => x.length);
  const supported = names.filter(x => /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(x) &&
    !/^(?:docker-desktop(?:-data)?|rancher-desktop(?:-data)?)$/i.test(x));
  if (selected) {
    const actual = supported.find(x => x.toLowerCase() === selected.toLowerCase());
    if (!actual) throw new RuntimeIssue("Die eingetragene WSL-Distribution ist nicht verfügbar. Prüfe ihren Namen in den Plugin-Einstellungen.");
    return actual;
  }
  if (supported.length === 0) throw new RuntimeIssue("Keine passende WSL-Distribution gefunden. Die Windows-Version braucht ein eigenes Linux in WSL.");
  if (supported.length !== 1 || names.some(x => !supported.includes(x) && !/^(?:docker-desktop|rancher-desktop)(?:-data)?$/i.test(x))) {
    throw new RuntimeIssue("Mehrere oder nicht eindeutig erkennbare WSL-Umgebungen. Trage unter „WSL-Distribution“ den Namen deiner Linux-Umgebung ein.");
  }
  return supported[0];
}

export async function command(file: string, profile: string, distribution: string, binary: string, signal: AbortSignal, provision = false) {
  signal.throwIfAborted();
  if (process.platform === "linux") {
    checkNode(process.versions.node);
    return { command: process.execPath, args: [file, profile] };
  }
  if (process.platform !== "win32") throw new RuntimeIssue("Linux oder Windows mit WSL erforderlich.");
  const root = process.env.SystemRoot;
  if (!root || !/^[a-z]:\\/i.test(root)) throw new RuntimeIssue("Windows-Systempfad fehlt.");
  const wsl = win32.join(root, "System32", "wsl.exe");
  async function run(args:string[], message:string) {
    try {
      const {stdout} = await promisify(execFile)(wsl,args,{signal,windowsHide:true,timeout:args.includes("/bin/sh") ? 90000 : 20000,
        encoding:"buffer",maxBuffer:16384,env:{ SystemRoot:root, WINDIR:root }});
      return stdout;
    } catch {
      signal.throwIfAborted();
      throw new RuntimeIssue(message);
    }
  }
  const names = await run(["--list","--quiet"], "WSL ist nicht erreichbar. Prüfe, ob Windows eine Linux-Umgebung bereitstellt.");
  const flags = wslArgs(selectDistribution(names, distribution));
  if (provision && binary) throw new RuntimeIssue("Wähle die verwaltete Node-Laufzeit oder einen eigenen Node-Pfad in WSL.");
  let node = wslNode(binary);
  const uid = await run([...flags,"/usr/bin/id","-u"], "Das Linux-Konto konnte nicht starten. Prüfe deine WSL-Distribution.");
  if (!/^[1-9]\d*$/.test(uid.toString().trim())) {
    throw new RuntimeIssue("Für die Einrichtung ist ein normales Linux-Konto in WSL erforderlich. Prüfe den Standardbenutzer.");
  }
  const output = await run([...flags, "/usr/bin/wslpath", "-a", "-u", file],
    "Der temporäre Windows-Ordner ist für WSL nicht erreichbar.");
  const path = output.toString().replace(/\r?\n$/, "");
  if (!absolutePath(path) || !path.endsWith("/" + win32.basename(file))) throw new RuntimeIssue("WSL-Pfad ungültig.");
  if (provision) node = wslNode(await managedNode(file,path,flags,profile === "--serve",signal,run));
  const version = await run([...flags,node,"--version"], "Node.js startet im WSL-Konto nicht. Aktiviere „Node.js für WSL bereitstellen“ oder prüfe den eigenen Node-Pfad.");
  checkNode(version.toString().trim());
  return { command: wsl, args: [...flags, node, path, profile] };
}

export async function stage(profile: string, distribution: string, binary: string, signal: AbortSignal, provision = false) {
  signal.throwIfAborted();
  if (!absolutePath(profile) || createHash("sha256").update(core).digest("hex") !== digest) {
    throw new Error("Profil oder Connector ungültig.");
  }
  const dir = await mkdtemp(join(tmpdir(), "novaspace-lms-"));
  const file = join(dir, "connector.cjs");
  const cleanup = () => rm(dir, { recursive: true, force: true, maxRetries: 3 });
  try {
    await writeFile(file, core, { mode: 0o600, flag: "wx" });
    const params = await command(file, profile, distribution, binary, signal, provision);
    signal.throwIfAborted();
    return { params, cleanup };
  } catch (error) {
    await cleanup();
    throw error;
  }
}
