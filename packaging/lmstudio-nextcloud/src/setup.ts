// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { execFile, spawn, type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { request } from "node:http";
import { setTimeout as delay } from "node:timers/promises";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { join, win32 } from "node:path";
import { tmpdir } from "node:os";
import { promisify } from "node:util";
import { absolutePath, command, RuntimeIssue } from "./launch";
import { setupSource } from "./setup.generated";

type Runtime = { distribution: string, binary: string, provision: boolean, signal: AbortSignal };

async function helper<T>(runtime: Runtime, mode: "--serve" | "--locate" | "--grants",
    run: (exe: string, args: string[], env: NodeJS.ProcessEnv) => Promise<T>) {
  runtime.signal.throwIfAborted();
  const dir = await mkdtemp(join(tmpdir(), "novaspace-setup-"));
  const file = join(dir, "setup.cjs");
  try {
    await writeFile(file, setupSource, { mode: 0o600, flag: "wx" });
    const {command: exe, args} = await command(file, mode, runtime.distribution, runtime.binary, runtime.signal, runtime.provision);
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
  } catch (error) {
    if (error instanceof RuntimeIssue) throw error;
    throw new Error("Kein eingerichtetes Profil gefunden. Schalte „Einrichtung im Browser öffnen“ ein und bestätige die Verbindung.");
  }
}

export type Grants = {cloud:string; read:string[], write:string[], apps:Record<string,string>};

export async function readGrants(runtime: Runtime, profile: string, actor: string): Promise<Grants> {
  return helper(runtime, "--grants", async (exe, args, env) => {
    const {stdout} = await promisify(execFile)(exe, [...args, profile, actor], {
      env, signal:runtime.signal, timeout:30000, maxBuffer:65536, windowsHide:true
    });
    const data = JSON.parse(stdout);
    if (!Array.isArray(data.read) || !Array.isArray(data.write) || !data.apps ||
        ![...data.read, ...data.write].every(name => typeof name === "string" && /^[a-z][a-z0-9_]*$/.test(name))) {
      throw new Error("Unbestätigte Freigabe.");
    }
    return data;
  });
}

// A Linux listener may become available in Windows only after the WSL relay starts.
// The probe never submits the URL fragment or follows a redirect.
export async function awaitHelper(href: string, signal: AbortSignal) {
  const match = /^http:\/\/127\.0\.0\.1:([1-9]\d{0,4})\/#[0-9a-f]{64}$/.exec(href);
  if (!match || Number(match[1]) > 65535) throw new Error();
  const expected = createHash("sha256").update(href.split("#")[1]).digest("hex");
  const until = AbortSignal.any([signal, AbortSignal.timeout(10000)]);
  while (!until.aborted) {
    const ready = await new Promise<boolean>(resolve => {
      const req = request({hostname:"127.0.0.1", port:Number(match[1]), method:"HEAD",
        path:"/ready", agent:false, signal:AbortSignal.any([until, AbortSignal.timeout(900)])}, res => {
        res.resume();
        resolve(res.statusCode === 204 && res.headers["x-novaspace-instance"] === expected);
      });
      req.once("error", () => resolve(false));
      req.end();
    });
    if (ready) return;
    await delay(200, undefined, {signal:until}).catch(() => {});
  }
  signal.throwIfAborted();
  throw new RuntimeIssue("Die lokale Einrichtung ist noch nicht erreichbar. Prüfe die WSL-Distribution und schalte „Einrichtung im Browser öffnen“ aus und wieder ein.");
}

export async function openBrowser(href: string, signal: AbortSignal) {
  await awaitHelper(href, signal);
  signal.throwIfAborted();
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
let pendingStart: AbortController | undefined;
// LM Studio can refresh the provider repeatedly while the setting stays on.
let launched = false;
export function stopSetup() {
  launched = false;
  pendingStart?.abort();
  active?.kill();
  active = undefined;
}
export async function startSetup(runtime: Runtime) {
  if (opening) return opening;
  if (active || launched) return;
  const openingController = new AbortController();
  pendingStart = openingController;
  const signal = AbortSignal.any([runtime.signal, openingController.signal]);
  opening = helper({...runtime, signal}, "--serve", async (exe, args, env) => {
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
      signal.throwIfAborted();
      if (active !== child) throw new Error();
      await openBrowser(href, signal);
      signal.throwIfAborted();
      launched = true;
    } catch (error) {
      child.kill();
      throw error;
    }
  }).catch(error => {
    if (openingController.signal.aborted) return;
    if (error instanceof RuntimeIssue) throw error;
    throw new Error("Die lokale Einrichtung konnte nicht starten. Prüfe dein Linux-Profil und den Standardbrowser.");
  }).finally(() => { opening = undefined; pendingStart = undefined; });
  return opening;
}
