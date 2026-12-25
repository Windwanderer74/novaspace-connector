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
import { StartupIssue, type StartupKey } from "./startup";
export { RuntimeIssue };

const digest = "fc2c18f312737c871a3be6d89cf196ff6fec429e67188893286db26bc1936d74";

export function absolutePath(path: string) {
  return path.startsWith("/") && path.length <= 2048 &&
    !/[\\\x00-\x1f\x7f]/.test(path) &&
    path.slice(1).split("/").every(p => p.trim() && p !== "." && p !== "..");
}

export function wslArgs(distribution: string) {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(distribution)) {
    throw new StartupIssue("distributionName");
  }
  return ["--distribution", distribution, "--exec"];
}

export function wslNode(value: string) {
  if (!value) return "node";
  if (!absolutePath(value) || !value.endsWith("/node")) {
    throw new RuntimeIssue("nodePath");
  }
  return value;
}

export function checkNode(version: string) {
  const match = /^v?(\d+)\.(\d+)\.\d+$/.exec(version);
  if (!match || +match[1] < 22 || (+match[1] === 22 && +match[2] < 13)) {
    throw new RuntimeIssue("nodeVersion");
  }
}

export function selectDistribution(raw: Buffer, selected: string) {
  const output = raw.toString(raw.includes(0) ? "utf16le" : "utf8").replace(/^\uFEFF/, "");
  const names = output.split(/\r?\n/).map(x => x.trim()).filter(x => x.length);
  const supported = names.filter(x => /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(x) &&
    !/^(?:docker-desktop(?:-data)?|rancher-desktop(?:-data)?)$/i.test(x));
  if (selected) {
    const actual = supported.find(x => x.toLowerCase() === selected.toLowerCase());
    if (!actual) throw new RuntimeIssue("distributionMissing");
    return actual;
  }
  if (supported.length === 0) throw new RuntimeIssue("noDistribution");
  if (supported.length !== 1 || names.some(x => !supported.includes(x) && !/^(?:docker-desktop|rancher-desktop)(?:-data)?$/i.test(x))) {
    throw new RuntimeIssue("selectDistribution");
  }
  return supported[0];
}

export async function command(file: string, profile: string, distribution: string, binary: string, signal: AbortSignal, provision = false) {
  signal.throwIfAborted();
  if (process.platform === "linux") {
    checkNode(process.versions.node);
    return { command: process.execPath, args: [file, profile] };
  }
  if (process.platform !== "win32") throw new RuntimeIssue("platform");
  const root = process.env.SystemRoot;
  if (!root || !/^[a-z]:\\/i.test(root)) throw new RuntimeIssue("systemPath");
  const wsl = win32.join(root, "System32", "wsl.exe");
  async function run(args:string[], message:StartupKey) {
    try {
      const {stdout} = await promisify(execFile)(wsl,args,{signal,windowsHide:true,timeout:args.includes("/bin/sh") ? 90000 : 20000,
        encoding:"buffer",maxBuffer:16384,env:{ SystemRoot:root, WINDIR:root }});
      return stdout;
    } catch {
      signal.throwIfAborted();
      throw new RuntimeIssue(message);
    }
  }
  const names = await run(["--list","--quiet"], "wslUnavailable");
  const flags = wslArgs(selectDistribution(names, distribution));
  if (provision && binary) throw new RuntimeIssue("nodeConflict");
  let node = wslNode(binary);
  const uid = await run([...flags,"/usr/bin/id","-u"], "accountUnavailable");
  if (!/^[1-9]\d*$/.test(uid.toString().trim())) {
    throw new RuntimeIssue("accountRequired");
  }
  const output = await run([...flags, "/usr/bin/wslpath", "-a", "-u", file],
    "tempFolder");
  const path = output.toString().replace(/\r?\n$/, "");
  if (!absolutePath(path) || !path.endsWith("/" + win32.basename(file))) throw new RuntimeIssue("wslPath");
  if (provision) node = wslNode(await managedNode(file,path,flags,profile === "--serve",signal,run));
  const version = await run([...flags,node,"--version"], "nodeUnavailable");
  checkNode(version.toString().trim());
  return { command: wsl, args: [...flags, node, path, profile] };
}

export async function stage(profile: string, distribution: string, binary: string, signal: AbortSignal, provision = false) {
  signal.throwIfAborted();
  if (!absolutePath(profile) || createHash("sha256").update(core).digest("hex") !== digest) {
    throw new StartupIssue("invalidProfile");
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
