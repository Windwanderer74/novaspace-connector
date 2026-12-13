// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./fixture.cjs");
const catalogue = require("../fixtures/catalogue.json");
const plugin = require("../dist/index.cjs");

async function scenario(t) {
  const {config,state,ctl} = await fixture(t);
  const open = (extra={}) => plugin.toolsProvider({
    abortSignal:ctl.signal,
    getPluginConfig:()=>({get:key=>({...config, file:"", enabled:false, granted:true,...extra})[key]})
  });
  const enable = (area,level="read")=> { state.apps[area] = state.areas[area] = level; };
  return {state,config,ctl,enable,open};
}
const names = list => list.map(t=>t.name).sort();
function call(list,name,args={}) {
  const item = list.find(tool=>tool.name===name);
  assert(item, name);
  return item.implementation(args,{signal:new AbortController().signal});
}

test("actual SDK, three tools in the same MCP session, selective revocation and no cached content", async t=>{
  const {state,config,open,enable,ctl}=await scenario(t);
  enable("deck");
  state.names.push("list_boards","files_list");
  const list=await open();
  assert.deepEqual(names(list),["files_list","files_read_text","list_boards"]);
  assert.equal((await call(list,"files_read_text",{path:config.file})).data.text,state.text);
  assert.equal((await call(list,"files_list",{folder:"/Probe"})).data.entries[0].fileId,"72");
  assert.equal((await call(list,"list_boards")).data.boards[0].title,"TESTBOARD88");
  state.names=["list_boards"]; state.revision++;
  const before=state.dav;
  assert.equal((await call(list,"files_read_text",{path:config.file})).ok,false);
  assert.equal((await call(list,"files_list",{folder:"/Probe"})).ok,false);
  assert.equal(state.dav,before);
  assert.equal((await call(list,"list_boards")).data.boards[0].id,88);
  assert.deepEqual(names(await open()),["list_boards"]);
  ctl.abort();
  assert.equal((await call(list,"list_boards")).ok,false);
});
test("no silent widening of the old probe, no tools for disabled or missing grants",async t=>{
  const {state,open}=await scenario(t);
  await assert.rejects(open({enabled:true}),/Entweder/);
  assert.deepEqual(await open({granted:false}),[]);
  state.enabled=false;
  assert.deepEqual(await open(),[]);
  state.enabled=true;
  state.names=[];
  assert.deepEqual(await open(),[]);
  state.names=["not_in_the_catalogue"];
  assert.deepEqual(await open(),[]);
});
test("area, app and additional scopes all apply; exact local filter cannot add grants",async t=>{
  const {state,open,enable}=await scenario(t);
  enable("deck");
  state.names=["files_list","deck_resolve_attachment_file","list_boards","deck_attach_file","files_share_create"];
  state.apps.files="off";
  assert.deepEqual(names(await open({changes:true})),["list_boards"]);
  enable("files","write");
  state.areas.deck="off";
  assert.deepEqual(names(await open({changes:true})),["files_list"]);
  enable("deck","write");
  assert.deepEqual(names(await open({filter:" list_boards, files_read_text "})),["list_boards"]);
  assert.deepEqual(names(await open({changes:true})),["deck_attach_file","deck_resolve_attachment_file","files_list","list_boards"]);
  state.areas.sharing="write";
  assert(names(await open({changes:true})).includes("files_share_create"));
});
test("wrong actor, invalid policy catalogue or revoked connection never open a tool set",async t=>{
  const {config,state,open}=await scenario(t);
  await assert.rejects(open({actor:"another"}),e=>!e.message.includes(config.profile));
  assert.equal(state.checks,0);
  state.catalogue="0".repeat(64);
  await assert.rejects(open(),/Kein Start/);
  state.catalogue=catalogue.hash;
  state.active=false;
  await assert.rejects(open(),/Kein Start/);
  assert.equal(state.dav,0);
});
test("writes require both grants and local opt-in; verified creation and revocation",async t=>{
  const {state,open,enable}=await scenario(t);
  enable("files","write"); state.names=["files_create_folder"];
  const args={path:"/Probe/New"};
  assert.deepEqual(await open(),[]);
  state.areas.files="read";
  assert.deepEqual(await open({changes:true}),[]);
  enable("files","write");
  const list=await open({changes:true});
  assert.equal((await call(list,"files_create_folder",{...args,overwrite:true})).ok,false);
  assert.equal(state.writes,0);
  const made=await call(list,"files_create_folder",args);
  assert.equal(made.ok,true);
  assert.equal(made.data.verified,true);
  assert.equal(state.writes,1);
  state.revoke();
  assert.equal((await call(list,"files_create_folder",args)).ok,false);
  assert.equal(state.writes,1);
});
for (const why of ["revokeDuringWrite","missingAfterWrite"]) test("no false success or retry on "+why,async t=>{
  const {state,open,enable}=await scenario(t);
  enable("files","write"); state.names=["files_create_folder"]; state[why]=true;
  const r=await call(await open({changes:true}),"files_create_folder",{path:"/Probe/New"});
  assert.equal(r.ok,false);
  assert.equal(r.outcome,"write_status_unconfirmed");
  assert.equal(r.retryable,false);
  assert.equal(state.writes,1);
});
test("revoked while receiving text; model never receives the body",async t=>{
  const {state,config,open}=await scenario(t);
  const list=await open();
  state.revokeDuringRead=true;
  const r=await call(list,"files_read_text",{path:config.file});
  assert.equal(state.reads,1);
  assert.equal(r.ok,false);
  assert(!JSON.stringify(r).includes(state.text));
});
test("search modes are the intersection with indexing and original PDF access",async t=>{
  const {state,open}=await scenario(t);
  state.names=["files_rag"];
  const list=await open();
  assert.deepEqual(names(list),["files_search"]);
  assert.deepEqual(list[0].parametersJsonSchema.properties.mode.enum,["file_status"]);
  assert.throws(()=>list[0].checkParameters({query:"u"}));
  assert.equal((await call(list,"files_search",{mode:"content",query:"u"})).ok,false);
  state.names.push("files_search","files_read_pdf_original_chunk");
  const [search]=await open({filter:"files_search"});
  assert.deepEqual(search.parametersJsonSchema.properties.mode.enum,["name","file_status","content"]);
});
test("all portable declarations from the pinned core, local-only and transport secrets excluded",async t=>{
  const {state,open}=await scenario(t);
  for (const k of Object.keys(state.apps)) state.apps[k]=["mail","talk","announcements"].includes(k)?"read":"write";
  for (const area of catalogue.areas) state.areas[area.id]=area.write?"write":"read";
  state.names=catalogue.tools.map(t=>t.name);
  const list=await open({changes:true});
  const excluded=["tables_pilot_update","tables_pilot_version","tables_share_soul","files_prepare_upload","files_download","files_rag"];
  assert.deepEqual(names(list),state.names.filter(n=>!excluded.includes(n)).sort());
  assert.equal(list.length,203);
  const withTransfer=await open({changes:true,transfers:true});
  assert.equal(withTransfer.length,205);
  assert.deepEqual(names(withTransfer).filter(n=>!names(list).includes(n)),["files_download","files_prepare_upload"]);
  const all=await open({changes:true,transfers:true,connectionInfo:true});
  assert.equal(all.length,207);
  assert.deepEqual(names(all).filter(n=>!names(withTransfer).includes(n)),["nextcloud_account","nextcloud_capabilities"]);
  const ro=await open();
  assert(ro.every(tool=>catalogue.tools.find(t=>t.name===tool.name).readOnly));
  assert(!names(ro).includes("mindmap_project_folders"));
  console.log("Plugin metadata test: read-only",ro.length,"with changes",list.length);
  assert.equal(state.writes,0);
});
test("status is opt-in, respects calendar scope and stops at revocation",async t=>{
  const {state,open,enable,config}=await scenario(t);
  const a=await open({connectionInfo:true});
  assert.deepEqual(names(a),["files_read_text","nextcloud_capabilities"]);
  assert.equal((await call(a,"nextcloud_capabilities")).data.serverVersion,"34.0.2");
  enable("calendar");
  const b=await open({connectionInfo:true});
  assert.equal((await call(b,"nextcloud_account")).data.uid,config.actor);
  state.active=false;
  assert.equal((await call(b,"nextcloud_capabilities")).ok,false);
  assert.equal((await call(b,"nextcloud_account")).ok,false);
});
