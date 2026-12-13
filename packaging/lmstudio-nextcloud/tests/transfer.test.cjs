// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test=require("node:test");
const assert=require("node:assert/strict");
const { EventEmitter }=require("node:events");
const cp=require("node:child_process");
const {fixture}=require("./fixture.cjs");
const plugin=require("../dist/index.cjs");

async function begin(t,upload) {
  const {config,state,ctl}=await fixture(t);
  state.names=["files_download","files_prepare_upload"];
  state.apps.files=state.areas.files="write";
  Object.assign(config,{enabled:false,granted:true,transfers:true,changes:upload});
  const list=await plugin.toolsProvider({abortSignal:ctl.signal,getPluginConfig:()=>({get:k=>config[k]})});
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
  const result=item.implementation(upload?{path:"/Probe/New"}:{path:config.file,fileId:"72",etag:'"v1"'},{signal:ctl.signal});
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
  return {state,post,result,ctl};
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
