// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, win32 } from "node:path";
import { promisify } from "node:util";
import { core } from "./core.generated";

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
    throw new Error("Absoluten Linux-Pfad zur Node.js-Datei prüfen.");
  }
  return value;
}

export async function command(file: string, profile: string, distribution: string, binary: string, signal: AbortSignal) {
  if (process.platform === "linux") {
    return { command: process.execPath, args: [file, profile] };
  }
  if (process.platform !== "win32") throw new Error("Linux oder Windows mit WSL erforderlich.");
  const root = process.env.SystemRoot;
  if (!root || !/^[a-z]:\\/i.test(root)) throw new Error("Windows-Systempfad fehlt.");
  const wsl = win32.join(root, "System32", "wsl.exe");
  const flags = wslArgs(distribution);
  const node = wslNode(binary);
  const { stdout } = await promisify(execFile)(wsl, [...flags, "/usr/bin/wslpath", "-a", "-u", file], {
    signal, windowsHide: true, timeout: 20000, maxBuffer: 8192,
    env: { SystemRoot: root, WINDIR: root }
  });
  const path = stdout.replace(/\r?\n$/, "");
  if (!absolutePath(path) || !path.endsWith("/" + win32.basename(file))) throw new Error("WSL-Pfad ungültig.");
  return { command: wsl, args: [...flags, node, path, profile] };
}

export async function stage(profile: string, distribution: string, binary: string, signal: AbortSignal) {
  signal.throwIfAborted();
  if (!absolutePath(profile) || createHash("sha256").update(core).digest("hex") !== digest) {
    throw new Error("Profil oder Connector ungültig.");
  }
  const dir = await mkdtemp(join(tmpdir(), "novaspace-lms-"));
  const file = join(dir, "connector.cjs");
  const cleanup = () => rm(dir, { recursive: true, force: true, maxRetries: 3 });
  try {
    await writeFile(file, core, { mode: 0o600, flag: "wx" });
    const params = await command(file, profile, distribution, binary, signal);
    signal.throwIfAborted();
    return { params, cleanup };
  } catch (error) {
    await cleanup();
    throw error;
  }
}
