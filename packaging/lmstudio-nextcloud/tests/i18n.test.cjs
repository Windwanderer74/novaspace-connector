// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test=require("node:test");
const assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const {fixture,open,read,catalogue,source}=require("./i18n-fixture.cjs");
const keys=Object.keys(catalogue.de);
const errors=keys.filter(k=>k.startsWith("error."));
const sample={actor:"Dienst–Grüße",owner:"Alex <b>Ü</b>", cloud:"https://cloud.example.org"};
const trust={...sample,step:"trust",trust:{kid:"b".repeat(64)},adminUrl:sample.cloud+"/admin"};
const grant={...sample,step:"paired",allowed:true,reads:1,writes:2,write:true};
const slots=text=>[...text.matchAll(/\{[a-z]+\}/g)].map(m=>m[0]).sort();
test("Catalogue parity, placeholders and references in markup",()=>{
  assert.deepEqual(keys.sort(),Object.keys(catalogue.en).sort());
  assert.equal(keys.length,149);
  assert.equal(keys.filter(k=>k.startsWith("field.")).length,26);
  for(const key of keys){
    const de=catalogue.de[key], en=catalogue.en[key];
    assert.ok(de.trim()&&en.trim(),key);
    assert.deepEqual(slots(de),slots(en),key);
  }
  for(const [,key] of source.matchAll(/data-(?:t|label|placeholder|title)="([^"]+)"/g))assert(keys.includes(key),key);
  assert(!source.includes("innerHTML"));
  assert(!/localStorage|sessionStorage|document\.cookie/.test(source));
  const codes=new Set([...read("setup/entry.cjs").matchAll(/"(error\.\w+)"/g)].map(x=>x[1]));
  assert.deepEqual([...codes].sort(),errors.sort());assert.equal(errors.length,33);
});
test("Original grants, tool catalogue and original test remain untouched",()=>{
  for(const [file,hash] of Object.entries({
    "setup/access.cjs":"92d4fe4531e8001da7ef296f11ee998ded0ef76b9a248360b0ed85c6a9a09567",
    "fixtures/catalogue.json":"e0184d37ce999e996d11533d557daf390c521c56f62d7a288a15d109961eebfb",
    "tests/setup.test.cjs":"cc7084d46d77a5be00356ebc62b04298c7a3138aa37ff958f05bda32b15ecc56"
  }))assert.equal(createHash("sha256").update(read(file)).digest("hex"),hash);
});
test("DE → EN → DE keeps form values, focus, progress and accessible strings",async()=>{
  const f=await open();f.show({step:"start"});
  const form=f.get("create").elements;form.owner.value=sample.owner;
  f.get("locale").focus();
  for(const lang of ["de","en","de"]){
    f.lang(lang);
    assert.equal(f.document.documentElement.lang,lang);
    assert.equal(f.document.title,catalogue[lang].title);
    assert.equal(f.active(),f.get("locale"));
    assert.equal(form.owner.value,sample.owner);
    assert.equal(form.cloud.placeholder,catalogue[lang].placeholderUrl);
    assert.equal(f.get("extend").title,catalogue[lang].extension);
    assert.equal(f.all("ol")[0]["aria-label"],catalogue[lang].steps);
    assert.equal(f.all("ol li")[0]["aria-current"],"step");
    for(const el of f.all("[data-t]"))assert.equal(el.textContent,catalogue[lang][el.dataset.t]);
  }
  assert.equal(f.calls.length,0);
});
test("Unknown locale, missing EN and validation text fall back correctly",async()=>{
  const f=await open();f.show({step:"start"});
  f.lang("fr");assert.equal(f.document.documentElement.lang,"de");
  f.run("delete messages.en.intro");f.lang("en");
  assert.equal(f.run('t("intro")'),catalogue.de.intro);
  const url=f.get("create").elements.cloud;url.validity.typeMismatch=true;url.fire("invalid");
  assert.equal(url.validationMessage,catalogue.en.invalidUrl);
  f.lang("de");assert.equal(url.validationMessage,catalogue.de.invalidUrl);
  url.fire("input");assert.equal(url.validationMessage,"");
  const check=f.get("connect").elements.confirmed;check.validity.valueMissing=true;check.fire("invalid");
  assert.equal(check.validationMessage,catalogue.de.requiredConfirm);
});
test("Key, confirmation and unsent sample input survive translation, reset on uncheck",async()=>{
  const f=await open();f.show(trust);
  const {confirmed,password}=f.get("connect").elements;
  confirmed.checked=true;confirmed.fire("change");password.value="SYNTHETIC";
  const blob=f.get("download").href;f.lang("en");
  assert(confirmed.checked);assert.equal(password.value,"SYNTHETIC");assert(!f.get("account").hidden);
  assert.equal(f.get("fingerprint").textContent,trust.trust.kid);
  assert.equal(f.get("download").href,blob);assert.equal(f.get("admin").href,trust.adminUrl);
  assert.equal(f.get("actor").textContent,sample.actor);
  assert.equal(f.calls.length,0);
  confirmed.checked=false;confirmed.fire("change");assert(f.get("account").hidden);assert.equal(password.value,"");
});
test("Ten-minute ticket and local session expire independently during language changes",async()=>{
  const f=await open(); const link=sample.cloud+"/sample";const deadline=f.now()+600000;
  f.run("until=Date.now()+900000");f.show({...sample,step:"approve",link,ticketUntil:deadline,client:"DEMO"});
  f.advance(530000);f.lang("en");
  assert.equal(f.get("owner").textContent,sample.owner);assert.equal(f.get("technical").textContent,sample.actor);
  assert.equal(f.get("ticket").textContent,"Link valid for about 2 min");assert.equal(f.get("link").href,link);
  assert.equal(f.calls.length,0);
  f.answer({step:"extended"});await f.run('send("extend")');assert.equal(f.run("ticketUntil"),deadline);
  f.lang("de");assert.equal(f.get("message").textContent,catalogue.de.moreTicket);
  f.advance(71000);f.lang("en");assert(f.get("link").hidden);assert(!f.get("link").href);
  assert.equal(f.get("ticket").textContent,catalogue.en.ticketExpired);
  f.advance(780000);assert.equal(f.get("remaining").textContent,catalogue.en.lastMinute);
  f.advance(50000);assert(!f.get("expired").hidden);f.lang("de");assert(f.all("footer")[0].hidden);
  assert.equal(f.calls.length,1);
});
test("Saved profile, no grant, read, write, singular, plural and finish",async()=>{
  const f=await open(); f.show({...sample,step:"saved"});f.lang("en");
  assert.equal(f.get("savedTarget").textContent,sample.cloud);assert.equal(f.get("savedActor").textContent,sample.actor);
  f.show({...grant,allowed:false,reads:0,writes:0,write:false});
  assert.equal(f.get("rights").textContent,catalogue.en.grantHint);assert(f.get("handover").hidden);
  f.show({...grant,writes:0,write:false});assert.match(f.get("rights").textContent,/1 read tool in/);assert(f.get("grant").hidden);
  f.show({...grant,reads:0,writes:1});assert.match(f.get("rights").textContent,/1 tool that can/);
  f.show(grant);assert.match(f.get("rights").textContent,/1 read tool and 2 tools that can/);
  f.lang("de");assert.match(f.get("rights").textContent,/1 Lesefunktion und 2 Funktionen/);
  assert.equal(f.get("grant").textContent,catalogue.de.warning);assert(!f.get("grant").hidden);
  f.show({step:"closed"});f.lang("en");assert(!f.get("next").hidden);assert.equal(f.run("token"),"");
  assert.equal(f.calls.length,0);
});
test("Failed recheck cannot revive access or write hint on translation",async()=>{
  const f=await open();f.show(grant);f.answer({errorCode:"error.revoked",error:catalogue.de["error.revoked"]});
  await f.run('send("check")');
  for(const lang of ["en","de"]) {
    f.lang(lang);assert(f.get("handover").hidden&&f.get("grant").hidden);
    assert.equal(f.get("result").textContent,catalogue[lang].unclear);
    assert.equal(f.get("message").textContent,catalogue[lang]["error.revoked"]);
  }
  assert.equal(f.calls.length,1);
});
test("Every error switches without resubmitting. Unknown response is generic.",async()=>{
  const f=await open();f.show({step:"start"});
  for(const key of errors){
    f.answer({errorCode:key,error:catalogue.de[key]});await f.run('send("create")');
    for(const lang of ["en","de"]){f.lang(lang);assert.equal(f.get("message").textContent,catalogue[lang][key]);}
  }
  assert.equal(f.calls.length,errors.length);
  f.answer({errorCode:"error.fake",error:"UNTRUSTED"});await f.run('send("info")');f.lang("en");
  assert.equal(f.get("message").textContent,catalogue.en["error.failed"]);
});
test("Offline tour, ten scenes in both languages with inactive forms and no transport",()=>{
  if (require("node:fs").existsSync(require("node:path").join(__dirname,"../Vorschau.html")))
    assert(read("Vorschau.html")===require("../tools/preview.cjs"));
  const f=fixture(true);assert(f.all("input").every(x=>x.disabled));assert(f.all("button").every(x=>x.disabled));
  for(const lang of ["en","de"]){
    f.lang(lang);assert.equal(f.get("example").options.length,10);
    for(let i=0;i<10;i++){
      f.change("example",String(i));
      assert.equal(f.all("section").filter(e=>!e.hidden).length,1);
      assert(f.all("a").every(x=>!x.href));assert.equal(f.calls.length,0);
      assert(f.all("section").find(e=>!e.hidden).querySelector("h1").textContent);
      if(i===7)assert.equal(f.get("message").textContent,catalogue[lang]["error.separate"]);
    }
  }
});

for(const code of ["de","en"]){
  const en=code==="en", words=catalogue[code];
  test(code+" · manual import stays separate from optional browser import",()=>{
    assert.match(words.manual,/0\.6\.3/);
    assert.match(words.manual,en?/manual import/:/manuell/);
    assert.match(words.manual,/trusted-gateway\.json/);
    assert.match(words.adminDetails,en?/if available/:/falls verfügbar/);
    assert.match(words.adminHelp,en?/Choose public file/:/Öffentliche Datei auswählen/);
    assert.match(words.adminHelp,en?/whole Nextcloud instance/:/gesamte Nextcloud/);
    assert.match(words.adminHelp,en?/existing profile in place/:/nichts ersetzen/);
    assert.doesNotMatch([words.adminDetails,words.adminHelp,words.manual].join(" "),/0\.6\.4/);
    assert.match(words.approveHelp,en?/connection ID/:/Verbindungskennung/);
    assert.match(words.approveHelp,en?/all three/:/alle drei/);
  });
  test(code+" · permission hints identify the UI and never activate tools",async()=>{
    const f=await open();
    f.lang(code);
    f.show({...grant,allowed:false,reads:0,writes:0,write:false});
    assert.equal(f.get("rights").textContent,words.grantHint);
    assert(f.get("handover").hidden);
    for(const text of [words.choose,words.grantHint]){
      assert(text.includes("Einzelne Funktionen") && text.includes("Gespeichert"));
      if(en)assert(text.includes("Individual tools") && text.includes("Saved"));
    }
    assert.match(words.choose,en?/master switch last/:/Hauptschalter zuletzt/);
    assert.equal(f.calls.length,0);
  });
}
test("The packaged guides name the displayed folder label and retain the manual path",()=>{
  for(const name of ["README.md","HUB.md"]){
    const text=read(name);
    assert(text.includes("**Ordner lesen**"));
    assert(!text.includes("**Nextcloud-Ordner lesen**"));
    assert(text.includes("**Öffentliche Datei auswählen**"));
    assert(text.includes("0.6.3") && text.includes("manuell"));
    assert(text.includes("Hauptschalter") && text.includes("zuletzt"));
  }
  assert(read("README.md").includes("0.6.6-rc.1"));
  assert(read("QUICKSTART.en.md").includes("Control app 0.6.3"));
});
