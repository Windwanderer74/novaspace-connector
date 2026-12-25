// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test=require("node:test");
const assert=require("node:assert/strict");
const { EventEmitter }=require("node:events");
const cp=require("node:child_process");
const {fixture}=require("./fixture.cjs");
const plugin=require("../dist/index.cjs");

async function begin(t,upload,lang) {
  const {config,state,ctl}=await fixture(t);
  state.names=["files_download","files_prepare_upload"];
  state.apps.files=state.areas.files="write";
  Object.assign(config,{enabled:false,granted:true,transfers:true,changes:upload});
  const list=await plugin.toolsProvider({abortSignal:ctl.signal,getPluginConfig:()=>({get:k=>config[k]}),
    getGlobalPluginConfig:lang===undefined?undefined:s=>s.parse({fields:[{key:"language",value:lang}]})});
  const item=list.find(x=>x.name===(upload?"files_prepare_upload":"files_download"));
  if(!upload) assert.deepEqual(list.map(t=>t.name),["files_download"]);
  if(upload) assert.throws(()=>item.checkParameters({path:"/Probe/New",localPath:"/any/path"}));
  const open=Promise.withResolvers();
  const spawn=cp.spawn;
  t.mock.method(cp,"spawn",function(program,args,opts) {
    if(program!=="/usr/bin/xdg-open") return spawn(program,args,opts);
    const child=Object.assign(new EventEmitter(),{unref(){}});
    process.nextTick(()=>{ child.emit("spawn");open.resolve(args[0]); });
    return child;
  });
  const statuses=[];
  const result=item.implementation(upload?{path:"/Probe/New"}:{path:config.file,fileId:"72",etag:'"v1"'},{signal:ctl.signal,status:m=>statuses.push(m)});
  const href=await Promise.race([open.promise,result.then(r=>{throw Error("No dialog: "+JSON.stringify(r))})]);
  const {origin,hash}=new URL(href);
  assert.equal(new URL(href).hostname,"127.0.0.1");
  const post=(path,body,headers={})=>fetch(origin+path,{method:"POST",body,headers:{
    Origin:origin,Authorization:"Bearer "+hash.slice(1),"content-type":"application/octet-stream",...headers}});
  const page=await(await fetch(origin)).text();
  assert(!page.includes(hash.slice(1)));
  assert.equal((await post("/info",null,{Origin:"https://else.invalid"})).status,403);
  assert.equal((await post("/go",null,{Authorization:""})).status,403);
  const info=await(await post("/info")).json();
  assert.equal(info.upload,upload);
  assert.equal(state.tickets,undefined);
  assert(!JSON.stringify(info).includes("Bearer"));
  return {state,post,result,ctl,page,info,statuses,href};
}
test("download transfers bytes after confirmation and returns no credential or URL to the model",async t=>{
  const {state,post,result}=await begin(t,false);
  const response=await post("/go");
  assert.equal(response.status,200);
  assert.equal(await response.text(),state.text);
  const r=await result;
  assert.equal(r.deliveredToBrowser,true);
  assert.equal(state.tickets,1);
  assert(!/http|Bearer|authorization/i.test(JSON.stringify(r)));
});
test("upload of selected bytes uses one signed ticket, matches hash and returns verified receipt",async t=>{
  const {state,post,result}=await begin(t,true);
  const bytes=Buffer.from([1,0,9,65,21,255,1,44]);
  assert.equal((await post("/go",bytes)).status,204);
  const r=await result;
  assert(r.verified);
  assert.deepEqual(bytes,state.upload);
  assert.equal(state.writes,1);
  assert(!/Bearer|authorization|http/i.test(JSON.stringify(r)));
});
test("declining a transfer creates no upload, no ticket and no write",async t=>{
  const {state,post,result}=await begin(t,true);
  assert.equal((await post("/cancel")).status,204);
  assert.equal((await result).ok,false);
  assert.equal(state.tickets,undefined);
  assert.equal(state.writes,0);
});
test("rights revoked during the file picker deny transfer",async t=>{
  const {state,post,result}=await begin(t,true);
  state.revoke();
  assert.equal((await post("/go",Buffer.from("abc"))).status,409);
  assert.equal((await result).ok,false);
  assert.equal(state.tickets,undefined);
  assert.equal(state.writes,0);
});
test("unverified upload receipt is not a success or a second transfer",async t=>{
  const {state,post,result}=await begin(t,true);
  state.badHash=true;
  assert.equal((await post("/go",Buffer.from("test"))).status,409);
  const r=await result;
  assert.equal(r.ok,false);
  assert.equal(r.retryable,false);
  assert.equal(state.writes,1);
});

// Exercise the actual embedded script using a simulated picker and the real loopback service.
async function dialog(t,lang,upload=true,failedCancel=false) {
  const d=await begin(t,upload,lang), en=lang==="en";
  assert.deepEqual(d.statuses,[en?"Confirm or cancel the file transfer in your browser.":
    "Übertragung im Browser bestätigen oder abbrechen."]);
  assert.ok(d.page.includes('<html lang="'+(en?"en":"de")+'">'));
  assert.ok(d.page.includes('aria-label="'+(en?"Choose a local file":"Lokale Datei auswählen")+'"'));
  assert.ok(!d.page.includes(d.info.path) && !d.page.includes(d.info.actor));
  const el=Object.fromEntries(["info","title","path","note","file","submit","cancel","status"].map(id=>[id,{}]));
  el.file.files=[];
  let delivered, cleaned=false, calls=[];
  const script=d.page.match(/<script>([\s\S]+)<\/script>/)[1];
  await require("node:vm").runInNewContext(script,{
    document:{getElementById:id=>el[id],createElement:()=>({click(){delivered=this.download;}})},
    location:new URL(d.href),history:{replaceState(a,b,c){cleaned=c==="/";}},
    URL:{createObjectURL:()=> "blob:test"}, setTimeout(){},
    fetch:(route,init)=>{
      calls.push(route);
      if(failedCancel && route==="/cancel") return Promise.resolve(new Response(null,{status:403}));
      return d.post(route,init.body,init.headers);
    }
  });
  assert.equal(cleaned,true);
  assert.deepEqual(calls,["/info"]);
  assert.equal(el.path.textContent,d.info.path);
  assert.equal(el.info.textContent,d.info.cloud+" · "+d.info.actor);
  assert.equal(el.file.hidden,!upload);
  assert.equal(el.submit.disabled,upload);
  assert.equal(el.title.textContent,upload?(en?"Upload a new file":"Neue Datei hochladen"):
    (en?"Download a file":"Datei herunterladen"));
  assert.equal(el.submit.textContent,upload?(en?"Upload file now":"Datei jetzt hochladen"):
    (en?"Start download":"Download starten"));
  if(upload) assert.match(el.note.textContent,en?/will not be overwritten/:/bleiben erhalten/);
  const pick=bytes=>{el.file.files=[new Blob([bytes])];el.file.onchange();};
  return {...d,el,pick,calls,delivered:()=>delivered};
}

for (const lang of ["de","en"]) {
  const en=lang==="en";
  test(lang+" · upload checks size and confirms exactly one verified receipt",async t=>{
    const d=await dialog(t,lang);
    for(const size of [0,52428801,52428800]){
      d.el.file.files=[{size}];
      d.el.file.onchange();
      assert.equal(d.el.submit.disabled,size!==52428800);
      if(d.el.submit.disabled) assert.match(d.el.status.textContent,en?/non-empty.*50 MiB/:/nicht leere.*50 MiB/);
    }
    const bytes=Buffer.from("Grüße aus Frechen");
    d.pick(bytes);
    assert.equal(d.state.tickets,undefined);
    await d.el.submit.onclick();
    assert.equal((await d.result).verified,true);
    assert.equal(d.state.writes,1);
    assert.deepEqual(d.state.upload,bytes);
    assert.match(d.el.status.textContent,en?/^Upload confirmed/:/^Upload bestätigt/);
    assert.deepEqual(d.calls,["/info","/go"]);
  });
  test(lang+" · download preserves the Unicode filename and only confirms browser delivery",async t=>{
    const d=await dialog(t,lang,false);
    await d.el.submit.onclick();
    const r=await d.result;
    assert.equal(r.deliveredToBrowser,true);
    assert.equal(r.savedLocally,"unconfirmed");
    assert.equal(d.delivered(),"Grüße 1.txt");
    assert.equal(d.state.tickets,1);
    assert.match(d.el.status.textContent,en?/handed to your browser/:/Browser übergeben/);
  });
  test(lang+" · a cancelled transfer issues no ticket",async t=>{
    const d=await dialog(t,lang);
    await d.el.cancel.onclick();
    assert.match(d.el.status.textContent,en?/^Cancelled/:/^Abgebrochen/);
    assert.match((await d.result).message,en?/did not take place/:/nicht ausgeführt/);
    assert.deepEqual(d.calls,["/info","/cancel"]);
    assert.equal(d.state.writes,0);
    assert.equal(d.state.tickets,undefined);
  });
  test(lang+" · revocation after picking a file reaches both surfaces without a transfer",async t=>{
    const d=await dialog(t,lang);
    d.pick("abc");
    d.state.revoke();
    await d.el.submit.onclick();
    const r=await d.result;
    assert.deepEqual(Object.keys(r).sort(),["message","ok","retryable"]);
    assert.equal(r.ok,false);
    assert.equal(r.retryable,false);
    assert.equal(d.el.status.textContent,r.message);
    assert.match(r.message,en?/permission/:/nicht freigegeben/);
    assert.equal(d.state.tickets,undefined);
    assert.equal(d.state.writes,0);
  });
  test(lang+" · a bad receipt stays unconfirmed and does not trigger a retry",async t=>{
    const d=await dialog(t,lang);
    d.pick("abc");
    d.state.badHash=true;
    await d.el.submit.onclick();
    const r=await d.result;
    assert.equal(r.retryable,false);
    assert.match(r.message,en?/Do not repeat/:/nicht erneut/);
    assert.match(d.el.status.textContent,en?/could not be confirmed/:/nicht bestätigt/);
    assert.equal(d.state.writes,1);
    assert.equal(d.state.tickets,1);
    assert.deepEqual(d.calls,["/info","/go"]);
  });
}
test("Unreadable language falls back to German and a failed cancellation is not confirmed",async t=>{
  const d=await dialog(t,"unknown",true,true);
  await d.el.cancel.onclick();
  assert.match(d.el.status.textContent,/nicht bestätigt/);
  assert.equal(d.el.submit.disabled,true);
  assert.equal(d.el.cancel.disabled,true);
  d.ctl.abort();
  assert.equal((await d.result).ok,false);
  assert.equal(d.state.tickets,undefined);
});
