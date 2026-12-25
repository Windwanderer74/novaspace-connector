// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test = require("node:test");
const assert = require("node:assert/strict");
const {createHash} = require("node:crypto");
const {read,open,fixture:pageFixture,catalogue} = require("./i18n-fixture.cjs");
const {fixture} = require("./fixture.cjs");
const plugin = require("../dist/index.cjs");

const layouts = ["both","de","en"];
async function register(layout) {
  const handlers = {}, order = [];
  const ctx = {
    withConfigSchematics(s) { order.push("chat"); handlers.chat=s; return ctx; },
    withGlobalConfigSchematics(s) { order.push("global"); handlers.global=s; return ctx; },
    withToolsProvider(p) { order.push("provider"); handlers.provider=p; return ctx; }
  };
  if (layout==="both") await plugin.main(ctx);
  else await plugin.mainWithLabels(ctx,layout);
  assert.deepEqual(order,["chat","global","provider"]);
  const {chat,global,provider} = handlers;
  function call(values, language, signal=new AbortController().signal) {
    return provider({
      abortSignal: signal,
      getGlobalPluginConfig(s) {
        assert.equal(s,global);
        return s.parse({fields:language===undefined?[]:[{key:"language",value:language}]});
      },
      getPluginConfig(s) {
        assert.equal(s,chat);
        return s.parse(s.buildPartialConfig(values));
      }
    });
  }
  return {chat,global,call,order};
}

test("All layouts match the 0.1.0 SDK field contract except for display text",async()=>{
  for (const mode of layouts) {
    const {chat,global}=await register(mode);
    const fields=chat.serialize().fields;
    const structure=fields.map(({typeParams:{displayName,subtitle,...extra},...rest})=>({...rest,typeParams:extra}));
    assert.equal(fields.length,13);
    assert.equal(createHash("sha256").update(JSON.stringify(structure)).digest("hex"),
      "7534bb56f15f9e4ebd9bd9e0920b621cdf1904c96cdadd1798f2f7575b5fabdd");
    assert.equal(fields.filter(f=>f.typeParams.subtitle).length,mode==="both"?13:12);
    const [picker]=global.serialize().fields;
    assert.equal(global.serialize().fields.length,1);
    assert.equal(picker.fullKey,"language");
    assert.equal(picker.defaultValue,"de");
    assert.deepEqual(picker.typeParams.options.map(o=>o.value),["de","en"]);
    assert.match(picker.typeParams.subtitle,/Feldnamen bleiben gleich.*Labels stay fixed/);
  }
});

test("Every bilingual entry matches its two individual layouts, guide and wizard references",async()=>{
  const [both,de,en]=await Promise.all(layouts.map(async x=>(await register(x)).chat.serialize().fields));
  const guide=read("QUICKSTART.en.md"),view=read("setup/view.html");
  for (const [i,{typeParams:p,fullKey:key}] of both.entries()) {
    const a=de[i].typeParams,b=en[i].typeParams;
    assert.equal(p.displayName,a.displayName);
    assert.notEqual(a.displayName,b.displayName);
    assert.equal(p.subtitle,b.displayName+(key==="actor"?"":" · "+b.subtitle+" / "+a.subtitle));
    assert.ok(guide.includes("| "+a.displayName+" | "+b.displayName+" |"),key);
    assert.ok(view.includes('data-t="field.'+key+'"'),key);
    assert.ok(view.includes('data-altname="field.'+key+'"'),key);
    assert.equal(catalogue.de["field."+key],a.displayName);
    assert.equal(catalogue.en["field."+key],b.displayName);
    if (key!=="actor") {
      assert.equal(catalogue.de["field."+key+".hint"],a.subtitle);
      assert.equal(catalogue.en["field."+key+".hint"],b.subtitle);
    }
    for(const text of [p.displayName,p.subtitle]) assert.doesNotMatch(text,/undefined|null|\{\w+\}|[\r\n]/);
  }
});

test("Both languages explain file scope, recipient, deletion, transfers and the optional download",async()=>{
  const {chat}=await register("both");
  const help=Object.fromEntries(chat.serialize().fields.map(f=>[f.fullKey,f.typeParams.subtitle]));
  assert.match(help.file,/test read only.*nur für die Leseprobe/);
  assert.match(help.enabled,/Only this TXT file goes to the model.*Nur diese TXT-Datei geht ans Modell/);
  assert.match(help.granted,/test read.*go to the model.*Leseprobe.*ans Modell/);
  assert.match(help.changes,/delete.*without asking again.*ohne Rückfrage.*löschen/);
  assert.match(help.transfers,/Confirm each file.*Allow changes.*Jede Datei bestätigen.*Änderungen zulassen/);
  assert.match(help.connectionInfo,/service account ID.*server details.*model.*Dienstkennung.*Serverdaten.*Modell/);
  assert.match(help.provision,/30 MiB.*nodejs.org.*30 MiB.*nodejs.org/);
});

test("128 switch combinations and six Unicode strings survive DE to both to EN to DE",async()=>{
  const [both,de,en]=await Promise.all(layouts.map(async x=>(await register(x)).chat));
  const values={distribution:"WSL Grüße",profile:"/Fläche/ملف",actor:"служба",
    file:"/Test/Grüße.txt",binary:"/opt/Český/node",filter:"files_list, list_boards"};
  const switches=de.serialize().fields.filter(f=>f.typeKey==="boolean").map(f=>f.fullKey);
  assert.equal(switches.length,7);
  for (let mask=0;mask<128;mask++) {
    switches.forEach((name,i)=>values[name]=Boolean(mask & (1<<i)));
    const data=de.buildPartialConfig(values);
    const saved=JSON.stringify(data);
    for (const schema of [de,both,en,de]) {
      const parsed=schema.parse(data);
      for (const [key,value] of Object.entries(values)) assert.equal(parsed.get(key),value,key);
    }
    assert.equal(JSON.stringify(data),saved);
  }
});

test("Changing the pending selection alone does not call the provider or re-register the fields",async()=>{
  const {chat,global,order,call}=await register("both");
  const initial=JSON.stringify(chat.serialize());
  const conflict={enabled:true,granted:true};
  const pending=global.buildPartialConfig({language:"en"});
  assert.equal(global.parse(pending).get("language"),"en");
  // The host can still deliver an earlier snapshot at this point.
  await assert.rejects(call(conflict,"de"),/Entweder die Leseprobe/);
  await assert.rejects(call(conflict,global.parse(pending).get("language")),/Choose either/);
  await assert.rejects(call(conflict,"de"),/Entweder die Leseprobe/);
  assert.equal(JSON.stringify(chat.serialize()),initial);
  assert.deepEqual(order,["chat","global","provider"]);
});

test("An omitted German default or an invalid value never inherits the preceding English call",async()=>{
  const conflict={enabled:true,granted:true};
  for (const mode of layouts) {
    const {call}=await register(mode);
    for (const reset of [undefined,"fr",null,"DE","en-US",false]) {
      await assert.rejects(call(conflict,"en"),/Choose either/);
      await assert.rejects(call(conflict,reset),/Entweder die Leseprobe/);
    }
  }
});

test("Concurrent registrations keep the matching schema and independent message languages",async()=>{
  const sessions=await Promise.all(layouts.map(register));
  assert.equal(new Set(sessions.map(s=>s.chat)).size,3);
  const conflict={granted:true,enabled:true};
  await Promise.all(sessions.flatMap(({call})=>[
    assert.rejects(call(conflict,"de"),/Entweder die Leseprobe/),
    assert.rejects(call(conflict,"en"),/Choose either/),
    call({},undefined).then(tools=>assert.deepEqual(tools,[]))
  ]));
});

for (const mode of layouts) test(mode+" · one registration, two languages, same limited read and no new content after revocation",async t=>{
  const {call,order}=await register(mode);
  const {state:s,config,ctl}=await fixture(t);
  const before=JSON.stringify(config);
  const run=tool=>tool.implementation({},{signal:ctl.signal});
  const tools=[];
  for(const lang of ["de","en","de"]) {
    const list=await call(config,lang,ctl.signal);
    assert.deepEqual(list.map(t=>t.name),["files_read_text"]);
    assert.deepEqual(await run(list[0]),{ok:true,text:s.text});
    tools.push(list[0]);
  }
  assert.equal(s.reads,3);
  const dav=s.dav;
  s.names=[]; s.revision++; s.text="new · جملة · Grüße";
  const results=[];
  for(const tool of tools) {
    const response=await run(tool);
    assert.equal(response.ok,false);
    assert.ok(!JSON.stringify(response).includes(s.text));
    results.push(response.message);
  }
  assert.equal(results[0],results[2]);
  assert.notEqual(results[0],results[1]);
  assert.equal(s.reads,3); assert.equal(s.dav,dav); assert.equal(s.writes,0);
  assert.equal(JSON.stringify(config),before);
  assert.deepEqual(order,["chat","global","provider"]);
});

for (const preview of [false,true]) test((preview?"Offline":"Setup")+" guide changes all 13 explanations locally and stays open",async()=>{
  const page=preview?pageFixture(true):await open();
  const keys=plugin.configSchematics.serialize().fields.map(f=>"field."+f.fullKey);
  const title=page.all("[data-t]").filter(e=>keys.includes(e.dataset.t));
  const help=page.all("dd");
  const alternate=page.all("[data-altname]");
  assert.deepEqual(title.map(e=>e.dataset.t),keys);
  assert.deepEqual(help.map(e=>e.dataset.t),keys.map(k=>k+".hint"));
  assert.deepEqual(alternate.map(e=>e.dataset.altname),keys);
  const input=page.get("create").elements.owner;
  input.value="Pfad · Grüße · العربية";
  page.get("fieldGuide").open=true;
  for (const lang of ["de","en","de"]) {
    page.lang(lang);
    const other=lang==="en"?"de":"en";
    for (const [i,key] of keys.entries()) {
      assert.equal(title[i].textContent,catalogue[lang][key]);
      assert.equal(help[i].textContent,catalogue[lang][key+".hint"]);
      assert.equal(alternate[i].textContent,catalogue[other][key]);
      assert.equal(alternate[i].lang,other);
    }
    assert.equal(page.get("fieldGuide").open,true);
    assert.equal(input.value,"Pfad · Grüße · العربية");
    assert.equal(page.calls.length,0);
  }
});
