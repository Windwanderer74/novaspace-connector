// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { execFile, spawn, type ChildProcess } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { join, win32 } from "node:path";
import { tmpdir } from "node:os";
import { promisify } from "node:util";
import { absolutePath, command } from "./launch";
import { setupSource } from "./setup.generated";

type Runtime = { distribution: string, binary: string, signal: AbortSignal };

async function helper<T>(runtime: Runtime, mode: "--serve" | "--locate",
    run: (exe: string, args: string[], env: NodeJS.ProcessEnv) => Promise<T>) {
  runtime.signal.throwIfAborted();
  const dir = await mkdtemp(join(tmpdir(), "novaspace-setup-"));
  const file = join(dir, "setup.cjs");
  try {
    await writeFile(file, setupSource, { mode: 0o600, flag: "wx" });
    const {command: exe, args} = await command(file, mode, runtime.distribution, runtime.binary, runtime.signal);
    const env: NodeJS.ProcessEnv = {};
    for (const key of ["HOME", "PATH", "SystemRoot", "WINDIR", "USERPROFILE", "TEMP", "TMPDIR"]) {
      if (process.env[key]) env[key] = process.env[key];
    }
    runtime.signal.throwIfAborted();
    return await run(exe, args, env);
  } finally { await rm(dir, {recursive:true, force:true, maxRetries:3}); }
}

export async function locate(runtime: Runtime): Promise<{profile:string, actor:string}> {
  try {
    return await helper(runtime, "--locate", async (exe, args, env) => {
      const {stdout} = await promisify(execFile)(exe, args, {env, signal:runtime.signal,
        timeout:20000, maxBuffer:8192, windowsHide:true});
      const {profile, actor} = JSON.parse(stdout);
      if (typeof profile !== "string" || !absolutePath(profile) || typeof actor !== "string") throw new Error();
      return {profile, actor};
    });
  } catch {
    throw new Error("Kein eingerichtetes Profil gefunden. Einrichtung im Browser öffnen und unter Windows WSL prüfen.");
  }
}

function openBrowser(href: string) {
  const match = /^http:\/\/127\.0\.0\.1:([1-9]\d{0,4})\/#[0-9a-f]{64}$/.exec(href);
  if (!match || Number(match[1]) > 65535) throw new Error();
  const windows = process.platform === "win32";
  const program = windows ? win32.join(process.env.SystemRoot!, "System32", "rundll32.exe") : "/usr/bin/xdg-open";
  const args = windows ? ["url.dll,FileProtocolHandler", href] : [href];
  const browser = spawn(program, args, { windowsHide:true, stdio:"ignore" });
  return new Promise<void>((resolve, reject) => {
    browser.once("error", reject);
    browser.once("spawn", () => { browser.unref(); resolve(); });
  });
}

let active: ChildProcess | undefined;
let opening: Promise<void> | undefined;
// LM Studio can refresh the provider repeatedly while the setting stays on.
let launched = false;
export function stopSetup() {
  launched = false;
  active?.kill();
  active = undefined;
}
export async function startSetup(runtime: Runtime) {
  if (opening) return opening;
  if (active || launched) return;
  opening = helper(runtime, "--serve", async (exe, args, env) => {
    const child = spawn(exe, args, {env, windowsHide:true, stdio:["ignore","pipe","ignore"]});
    active = child;
    const clear = () => { if (active === child) active = undefined; };
    child.once("exit", clear);
    child.once("error", clear);
    try {
      const href = await new Promise<string>((resolve, reject) => {
        let line = "";
        const timer = setTimeout(() => reject(new Error()), 25000);
        const fail = () => { clearTimeout(timer); reject(new Error()); };
        child.once("error", fail);
        child.once("exit", fail);
        child.stdout.setEncoding("utf8").on("data", data => {
          line += data;
          if (line.length > 128) return fail();
          if (!line.endsWith("\n")) return;
          clearTimeout(timer);
          resolve(line.trimEnd());
        });
      });
      runtime.signal.throwIfAborted();
      if (active !== child) throw new Error();
      await openBrowser(href);
      launched = true;
    } catch (error) {
      child.kill();
      throw error;
    }
  }).catch(() => {
    throw new Error("Einrichtung konnte nicht starten. Unter Windows WSL und Node.js prüfen, unter Linux den Standardbrowser.");
  }).finally(() => { opening = undefined; });
  return opening;
}
