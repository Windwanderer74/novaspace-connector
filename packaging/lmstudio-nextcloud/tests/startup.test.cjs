// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const cp = require("node:child_process");
const { EventEmitter, once } = require("node:events");
const { fixture: view, read, catalogue } = require("./i18n-fixture.cjs");
const { fixture } = require("./fixture.cjs");
const plugin = require("../dist/index.cjs");

function open(config, language, ctl = new AbortController()) {
  return plugin.toolsProvider({
    abortSignal: ctl.signal,
    getPluginConfig: () => ({ get: key => config[key] }),
    getGlobalPluginConfig: schema => schema.parse({
      fields: language === undefined ? [] : [{key:"language", value:language}]
    })
  });
}
function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),"ns697-start-"));
  t.after(() => fs.rmSync(dir, {recursive:true,force:true}));
  return dir;
}

test("Every startup key has both texts and an original site in the TypeScript sources", t => {
  const outfile = path.join(temp(t),"messages.cjs");
  require("esbuild").buildSync({entryPoints:[path.resolve(__dirname,"../src/startup.ts")],
    outfile, platform:"node", format:"cjs", target:"node22", bundle:true});
  const {startupMessages, StartupIssue} = require(outfile);
  const sources = ["index","setup","launch","runtime"].map(n => read("src/"+n+".ts")).join("\n");
  assert.equal(Object.keys(startupMessages).length,26);
  for (const [key, {de, en}] of Object.entries(startupMessages)) {
    assert.ok(de.trim() && en.trim() && de !== en, key);
    assert.ok(sources.includes(JSON.stringify(key)), key);
    assert.equal(new StartupIssue(key).message,de);
    assert.equal(new StartupIssue(key,"en").message,en);
    assert.equal(new StartupIssue(key,"fr").message,de);
  }
});
test("SDK registers one global choice with German default, independent of chat settings", async () => {
  let schema, chat, provider;
  await plugin.main({withConfigSchematics: s=>chat=s,withGlobalConfigSchematics: s=>schema=s,
    withToolsProvider: cb=>provider=cb});
  assert.equal(provider,plugin.toolsProvider);
  assert.notEqual(schema,chat);
  assert.equal(schema.parse({fields:[]}).get("language"),"de");
  assert.equal(schema.parse({fields:[{key:"language",value:"en"}]}).get("language"),"en");
  await assert.rejects(open({granted:true,enabled:true},"en"),/Choose either the test read/);
  await assert.rejects(open({granted:true,enabled:true}),/Entweder die Leseprobe/);
});
test("An invalid or unavailable preference cannot override or expose the other fields", async () => {
  const config = {enabled:true,profile:"/tmp/redacted",actor:"private",file:"private.txt"};
  for (const value of ["fr", "EN", true, null, "en --extra", {language:"en"}]) {
    await assert.rejects(open(config,value), /Linux-Profil, Kennung/);
  }
  await assert.rejects(plugin.toolsProvider({abortSignal:new AbortController().signal,
    getPluginConfig:()=>({get:k=>config[k]}),
    getGlobalPluginConfig(){throw new Error("private");}
  }), {message:"Linux-Profil, Kennung des Dienstkontos und absoluten TXT-Pfad prüfen."});
});
test("Parallel calls do not share a language or disclose paths and IDs", async () => {
  const config = {enabled:true,profile:"/private",actor:"secret",file:"redacted.txt"};
  await Promise.all(["en","de","en","de"].map(async lang=>{
    await assert.rejects(open(config,lang), e=>
      e.key==="profileFields" && !/private|secret|redacted/.test(e.message) &&
      (lang==="en" ? /^Check the Linux/.test(e.message) : /^Linux-Profil/.test(e.message)));
  }));
});
test("Abort before startup remains an abort", async () => {
  const ctl = new AbortController();
  ctl.abort();
  await assert.rejects(open({setup:true},"en",ctl), {name:"AbortError"});
});
test("A missing profile stays masked in English", async t => {
  const home=temp(t);
  const original=process.env.HOME;
  process.env.HOME=home;
  try {
    await assert.rejects(open({enabled:true,profile:"",actor:"",file:"/Test/x.txt"},"en"),
      e=> e.key==="profileMissing" && e.message.startsWith("No profile") && !e.message.includes(home));
    assert.deepEqual(fs.readdirSync(home),[]);
  } finally {
    if(original===undefined)delete process.env.HOME;
    else process.env.HOME=original;
  }
});
test("The provider translates a runtime error from the launcher before opening setup", async t=>{
  // Simulate an older Linux runtime in this bundle only. No process or browser is started.
  const outfile=path.join(temp(t),"old-node.cjs");
  require("esbuild").buildSync({entryPoints:[path.resolve(__dirname,"../src/index.ts")],
    outfile, platform:"node", format:"cjs", target:"node22", bundle:true,
    define:{"process.versions.node":JSON.stringify("20.10.0")}});
  const old = require(outfile);
  for (const language of ["en","de"]) {
    await assert.rejects(old.toolsProvider({
      abortSignal:new AbortController().signal,
      getPluginConfig:()=>({get:key=>key==="setup"}),
      getGlobalPluginConfig:()=>({get:()=>language})
    }), e=>e.key==="nodeVersion" && e.message.includes("22.13") &&
      (language==="en" ? /requires Node/.test(e.message) : /braucht Node/.test(e.message)));
  }
});
test("SDK choice reaches the real bundled helper, local page and simulated controls", {timeout:18000}, async t=>{
  const home = temp(t);
  const spawn = cp.spawn;
  const launches = [];
  let child;
  // Only the helper runs. Intercept the request to open a desktop browser.
  t.mock.method(cp,"spawn",(file,args,options)=>{
    if (file===process.execPath && args[1]==="--serve") {
      child=spawn(file,args,{...options,env:{...options.env,HOME:home}});
      return child;
    }
    assert.equal(file,"/usr/bin/xdg-open");
    assert.equal(args.length,1);
    launches.push(args[0]);
    const fake=new EventEmitter();
    fake.unref=()=>{};
    process.nextTick(()=>fake.emit("spawn"));
    return fake;
  });
  t.after(async()=>{ await open({setup:false},"de"); });
  for (const choice of ["en","de","en --extra"]) {
    const lang=choice==="en"?"en":"de";
    const opposite=lang==="en"?"de":"en";
    assert.deepEqual(await open({setup:true},choice),[]);
    assert.deepEqual(await open({setup:true},opposite),[]);
    assert.equal(launches.length,1);
    const href = new URL(launches.pop());
    assert.equal(href.hostname,"127.0.0.1");
    assert.equal(href.search,"");
    const result = await fetch(href.origin);
    assert.equal(result.status,200);
    const page = await result.text();
    assert.ok(!page.includes(href.hash.slice(1)));
    assert.ok(page.includes('<html lang="'+lang+'">'));
    const f=view(false,page);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(f.document.title,catalogue[lang].title);
    assert.equal(f.get("locale").value,lang);
    assert.deepEqual(f.calls,[{action:"info"}]);
    f.get("create").elements.owner.value="Grüße";
    f.lang(opposite);
    assert.equal(f.document.title,catalogue[opposite].title);
    assert.equal(f.get("create").elements.owner.value,"Grüße");
    assert.deepEqual(f.calls,[{action:"info"}]);
    const stopped=once(child,"exit");
    await open({setup:false},choice);
    await stopped;
  }
  assert.deepEqual(fs.readdirSync(home),[]);
});
for (const lang of ["de","en"]) {
  test("Test file and revocation work with "+lang+" in the local fixture",async t=>{
    const {state,config,ctl}=await fixture(t);
    const tools=await open(config,lang,ctl);
    assert.deepEqual(tools.map(tool=>tool.name),["files_read_text"]);
    const run=()=>tools[0].implementation({},{signal:new AbortController().signal});
    assert.deepEqual(await run(),{ok:true,text:state.text});
    const dav=state.dav;
    state.revoke();
    assert.equal((await run()).ok,false);
    assert.equal(state.dav,dav);
    assert.equal(state.reads,1);
    ctl.abort();
  });
}
