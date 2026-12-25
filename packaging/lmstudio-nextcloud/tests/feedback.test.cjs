// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./fixture.cjs");
const plugin = require("../dist/index.cjs");
const path = require("node:path");
const esbuild = require("esbuild");
const vm = require("node:vm");

const built = esbuild.buildSync({
  entryPoints:[path.resolve(__dirname,"../src/feedback.ts")],
  platform:"node", format:"cjs", target:"node22", bundle:true, write:false
});
const lib = {exports:{}};
vm.runInNewContext(built.outputFiles[0].text, {module:lib});
const {feedback,denial} = lib.exports;

function open({config,ctl}, lang, extra={}) {
  const values = {...config, enabled:false, granted:true, ...extra};
  return plugin.toolsProvider({
    abortSignal:ctl.signal, getPluginConfig:()=>({get:k=>values[k]}),
    getGlobalPluginConfig:s=>s.parse({fields:[{key:"language",value:lang}]})
  });
}
function run(tool, args) {
  return tool.implementation(args,{signal:new AbortController().signal});
}
const codes = [
  "function_access_disabled", "function_area_disabled", "function_write_disabled",
  "connection_disabled", "connection_unavailable", "app_access_disabled",
  "app_write_disabled", "connection_changed"
];

test("Both catalogues are complete, only eight access outcomes can produce denial text",()=>{
  const de=feedback("de"), en=feedback("en");
  for (const [left,right,count] of [[de,en,9],[de.denied,en.denied,8],[de.dialog,en.dialog,18]]) {
    assert.equal(Object.keys(left).length,count);
    assert.deepEqual(Object.keys(left).sort(),Object.keys(right).sort());
    for (const [k,v] of Object.entries(left)) {
      if (typeof v==="string") assert.ok(v.trim() && right[k].trim() && right[k]!==v,k);
    }
  }
  assert.deepEqual(Object.keys(en.denied).sort(),[...codes].sort());
  for (const code of ["message","constructor","__proto__","toString",null,["connection_disabled"],
    "function_access_disabled\n","private", "write_status_unconfirmed"]) {
    assert.equal(denial(en,code),undefined);
  }
  for (const other of [null,undefined,"EN","xx",{language:"en"}]) assert.equal(feedback(other),de);
});

for (const lang of ["de","en"]) {
  const text=feedback(lang);
  test(lang+" · distinguish eight denied operations while withholding the original response",async t=>{
    const f=await fixture(t), {state:s,config:c}=f;
    s.names.push("files_create_folder");
    s.areas.files=s.apps.files="write";
    const tools=await open(f,lang,{changes:true});
    const read=tools.find(x=>x.name==="files_read_text");
    const write=tools.find(x=>x.name==="files_create_folder");
    const before=s.dav; // The initial PROPFIND checks the DAV root.
    const cases=[
      [s,"allowed",false], [s.areas,"files","off"], [s.areas,"files","read"],
      [s,"enabled",false], [s,"active",false], [s.apps,"files","off"],
      [s.apps,"files","read"], [s,"revokeDuringRead",true]
    ];
    for (const [i,[obj,key,value]] of cases.entries()) {
      const was=obj[key], outcome=codes[i];
      obj[key]=value;
      s.revision++;
      const r=value==="read"?await run(write,{path:"/Probe/New"}):await run(read,{path:c.file});
      assert.deepEqual(r,{ok:false,retryable:false,outcome,message:text.denied[outcome]});
      assert.equal(s.writes,0);
      if (i<7) assert.equal(s.dav,before);
      obj[key]=was;
      s.revision++;
    }
    assert.equal(s.reads,1);
  });

  test(lang+" · probe keeps the minimal error shape and never translates a file",async t=>{
    const f=await fixture(t);
    const [tool]=await open(f,lang,{granted:false,enabled:true});
    f.state.text="Grüße · Привіт · مرحبا · <b>unchanged</b>";
    assert.deepEqual(await run(tool,{}),{ok:true,text:f.state.text});
    assert.deepEqual(await run(tool,{path:"/other"}),{ok:false,message:text.noContent});
    const before=f.state.dav;
    f.state.revoke();
    assert.deepEqual(await run(tool,{}),{ok:false,message:text.denied.function_access_disabled});
    assert.equal(f.state.dav,before);
  });

  test(lang+" · invalid input and an unconfirmed write lead to different instructions",async t=>{
    const f=await fixture(t), s=f.state;
    s.areas.files=s.apps.files="write";
    s.names=["files_create_folder"];
    const [tool]=await open(f,lang,{changes:true});
    const path="/Probe/New";
    assert.deepEqual(await run(tool,{path,extra:true}),{ok:false,retryable:false,message:text.invalid});
    assert.equal(s.writes,0);
    s.revokeDuringWrite=true;
    const r=await run(tool,{path});
    assert.equal(r.message,text.uncertain);
    assert.match(r.message,lang==="en"?/Do not retry automatically/:/nicht automatisch wiederholen/);
    assert.equal(r.outcome,"write_status_unconfirmed");
    assert.equal(r.retryable,false);
    assert.equal(r.ok,false);
    assert.equal(s.writes,1);
  });

  test(lang+" · no grant offers no tools or access, invalid filter remains masked",async t=>{
    const f=await fixture(t);
    f.state.enabled=false;
    assert.deepEqual(await open(f,lang),[]);
    assert.equal(f.state.dav,0);
    f.state.enabled=true;
    await assert.rejects(open(f,lang,{filter:"private invalid name"}),err=>
      err.key==="startupFailed" && !err.message.includes("private") &&
      (lang==="en"?/^The connector/:/^Kein Start/).test(err.message));
    assert.equal(f.state.reads,0);
    assert.equal(f.state.writes,0);
  });
}

test("Two concurrent languages share no messages and offer identical tool definitions",async t=>{
  const f=await fixture(t);
  const c=require("../fixtures/catalogue.json"), s=f.state;
  for (const app of Object.keys(s.apps)) s.apps[app]=["mail","talk","announcements"].includes(app)?"read":"write";
  for (const a of c.areas) s.areas[a.id]=a.write?"write":"read";
  s.names=c.tools.map(t=>t.name);
  const [de,en]=await Promise.all(["de","en"].map(l=>open(f,l,{changes:true,transfers:true,connectionInfo:true})));
  const definitions=list=>list.map(({name,description,parametersJsonSchema})=>[name,description,parametersJsonSchema]);
  assert.equal(en.length,207);
  assert.deepEqual(definitions(de),definitions(en));
  const before=s.dav;
  s.revoke();
  const results=await Promise.all([de,en].map(list=>run(list.find(x=>x.name==="files_read_text"),{path:f.config.file})));
  assert.match(results[0].message,/nicht freigegeben/);
  assert.match(results[1].message,/permission/);
  assert.equal(s.dav,before);
  assert.equal(s.reads,0);
});
