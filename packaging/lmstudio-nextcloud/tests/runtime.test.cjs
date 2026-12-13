// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFile, execFileSync } = require("node:child_process");
const { promisify } = require("node:util");
const esbuild = require("esbuild");

function sandbox(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),"ns-runtime-test-"));
  t.after(() => fs.rmSync(root,{recursive:true,force:true}));
  function build(entry,name,define) {
    const outfile=path.join(root,name+".cjs");
    esbuild.buildSync({entryPoints:[path.resolve(__dirname,"../src",entry)],outfile,platform:"node",
      format:"cjs",target:"node22",bundle:true,define});
    return require(outfile);
  }
  return {root,build};
}

test("WSL command validates the selected account, direct Node and the translated path without installing",async t=>{
  const {root} = sandbox(t);
  // Linux test double. No Windows program is launched.
  const exe=path.join(root,"System32","wsl.exe");
  fs.mkdirSync(path.dirname(exe));
  fs.writeFileSync(exe,'#!/bin/sh\ncase "$1" in\n'+
    ' --list) printf "LinuxLab\\ndocker-desktop\\n"; exit 0;;\n'+
    'esac\n[ "$2" = LinuxLab ] && [ "$3" = --exec ] || exit 1\ncase "$4" in\n'+
    ' /usr/bin/id) echo 1000;;\n /usr/bin/wslpath) echo /mnt/c/tmp/setup.cjs;;\n'+
    ' node) echo v22.23.5;;\n /old/node) echo v20.10.0;;\n *) exit 1;;\nesac\n',{mode:0o700});
  // Route the Windows subprocess call to the controlled Linux test fixture.
  const outfile=path.join(root,"windows.cjs");
  const src=fs.readFileSync(path.resolve(__dirname,"../src/launch.ts"),"utf8");
  const rewritten=src.replace('win32.join(root, "System32", "wsl.exe")',JSON.stringify(exe));
  assert.notEqual(src,rewritten);
  esbuild.buildSync({stdin:{contents:rewritten,loader:"ts",resolveDir:path.resolve(__dirname,"../src")},
    outfile,bundle:true,platform:"node",target:"node22",format:"cjs",
    define:{"process.platform":'"win32"',"process.env.SystemRoot":JSON.stringify("C:\\Windows")}});
  const {command}=require(outfile);
  const cmd=(d,b,managed=false)=>command("C:\\tmp\\setup.cjs","--serve",d,b,new AbortController().signal,managed);
  assert.deepEqual((await cmd("","")).args,["--distribution","LinuxLab","--exec","node","/mnt/c/tmp/setup.cjs","--serve"]);
  await assert.rejects(cmd("","/old/node"),/22.13/);
  await assert.rejects(cmd("","/does/not/exist/node"),/startet/);
  await assert.rejects(cmd("","/opt/bin/node",true),/Wähle/);
  await assert.rejects(cmd("missing",""),/nicht verfügbar/);
});

test("managed runtime never installs on read and rejects incorrect download bytes",async t=>{
  const {root,build}=sandbox(t);
  const {managedNode}=build("runtime.ts","runtime");
  let fetched=0;
  t.mock.method(global,"fetch",async()=>{ fetched++;return new Response("wrong"); });
  const start=(install)=>{
    const file=path.join(fs.mkdtempSync(path.join(root,"work-")),"helper.cjs");
    return managedNode(file,file,[],install,new AbortController().signal,async()=>Buffer.from("MISSING\n"));
  };
  await assert.rejects(start(false),/zuerst/);
  assert.equal(fetched,0);
  await assert.rejects(start(true),/Download/);
  assert.equal(fetched,1);
});

if (process.env.NS_NODE_ARCHIVE) test("offline WSL staging, reuse, integrity and no overwrite",async t=>{
  const {root,build}=sandbox(t);
  const {managedNode}=build("runtime.ts","runtime");
  const home=path.join(root,"Linux home");
  fs.mkdirSync(home,{mode:0o700});
  let fetched=0;
  t.mock.method(global,"fetch",async(url,opts)=>{
    assert.equal(url,"https://nodejs.org/dist/v22.23.5/node-v22.23.5-linux-x64.tar.xz");
    assert.equal(opts.redirect,"error");
    fetched++;
    return new Response(fs.readFileSync(process.env.NS_NODE_ARCHIVE));
  });
  const run=async ([cmd,...args])=>(await promisify(execFile)(cmd,args,{encoding:"buffer",
    env:{HOME:home,PATH:"/usr/bin:/bin"}})).stdout;
  function start(install) {
    const file=path.join(fs.mkdtempSync(path.join(root,"working folder-")),"setup.cjs");
    return managedNode(file,file,[],install,new AbortController().signal,run);
  }
  const node=await start(true);
  assert.equal(execFileSync(node,["--version"],{encoding:"utf8"}).trim(),"v22.23.5");
  assert.equal(fs.statSync(node).mode&0o777,0o700);
  assert.equal(await start(false),node);
  assert.equal(await start(true),node);
  assert.equal(fetched,1);
  fs.writeFileSync(node,"changed");
  await assert.rejects(start(true));
  assert.equal(fetched,1);
  assert.equal(fs.readFileSync(node,"utf8"),"changed");
});

test("wait for the correct listener and never forward a secret or follow a redirect", async t => {
  const {build}=sandbox(t);
  const {awaitHelper}=build("setup.ts","launcher");
  const {createServer}=require("node:http");
  const {once}=require("node:events");
  const {createHash,randomBytes}=require("node:crypto");
  const token=randomBytes(32).toString("hex");
  let hits=0;
  const server=createServer((req,res)=>{
    assert.equal(req.method,"HEAD");
    assert.equal(req.url,"/ready");
    assert.ok(!JSON.stringify(req.headers).includes(token));
    hits++;
    if (hits===1) return res.writeHead(302,{Location:"/unwanted"}).end();
    const id=hits===2?"another app":createHash("sha256").update(token).digest("hex");
    res.writeHead(204,{"X-NovaSpace-Instance":id}).end();
  });
  server.listen(0,"127.0.0.1");
  t.after(()=>server.close());
  await once(server,"listening");
  const href="http://127.0.0.1:"+server.address().port+"/#"+token;
  await assert.rejects(awaitHelper(href.replace("127.0.0.1","example.invalid"),new AbortController().signal));
  await assert.rejects(awaitHelper(href,AbortSignal.abort()));
  assert.equal(hits,0);
  await awaitHelper(href,new AbortController().signal);
  assert.equal(hits,3);
});
