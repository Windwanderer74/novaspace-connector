// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./fixture.cjs");
const { open } = require("./i18n-fixture.cjs");
const pkg = require("../package.json");
const plugin = require("../dist/index.cjs");

test("Build information in the SDK and assistant uses the package and never guesses the app", async () => {
  const view = await open(), host = {
    withConfigSchematics(s) { this.chat = s; },
    withGlobalConfigSchematics(s) { this.global = s; },
    withToolsProvider() {}
  };
  await plugin.main(host);
  assert.equal(host.chat.serialize().fields.length, 13);
  const subtitle = host.global.serialize().fields[0].typeParams.subtitle;
  for (const language of ["de", "en"]) {
    view.lang(language);
    for (const label of [subtitle, view.get("buildInfo").textContent]) {
      assert.ok(label.includes(pkg.version));
      assert.ok(label.includes(pkg.novaSpaceCore));
      assert.match(label, language === "en" ? /Control app unknown/ : /Steuer-App unbekannt/);
      assert.match(label, language === "en" ? /Your Nextcloud/ : /Eigene Nextcloud/);
    }
  }
  assert.equal(view.calls.length, 0);
});

test("Clear the previous selection on denial, empty policy, expired session and failed recheck", async () => {
  const view = await open();
  const show = () => view.show({step:"paired", allowed:true, reads:2, writes:1, write:true,
    readNames:["files_list","calendar_list"], writeNames:["files_create_text"], cloud:"https://cloud.example.org", actor:"demo"});
  for (const target of ["denied", "empty", "expired", "closed"]) {
    show();
    assert.equal(view.get("selection").hidden, false);
    assert.equal(view.get("readNames").textContent,"files_list\ncalendar_list");
    assert.equal(view.get("writeNames").textContent,"files_create_text");
    if (target === "denied") {
      view.answer({error:"denied",errorCode:"error.denied"});
      await view.run('send("check")');
    } else if (target === "empty") {
      view.show({step:"paired",allowed:false,reads:0,writes:0,write:false});
    } else view.show({step:target});
    for (const code of ["de","en"]) {
      view.lang(code);
      assert.equal(view.get("selection").hidden,true);
      assert.equal(view.get("readNames").textContent,"");
      assert.equal(view.get("writeNames").textContent,"");
    }
  }
});

for (const language of ["de", "en"]) test(language + " · empty, file, Deck, calendar, local filter and revocation", async t => {
  const {config,state,ctl} = await fixture(t);
  const list = (filter="") => plugin.toolsProvider({
    abortSignal:ctl.signal,
    getGlobalPluginConfig:s=>s.parse(s.buildPartialConfig({language})),
    getPluginConfig:s=>s.parse(s.buildPartialConfig({...config,enabled:false,granted:true,filter}))
  });
  const statuses=[];
  const call = (tool, args={}) => tool.implementation(args,{signal:ctl.signal,status:s=>statuses.push(s)});
  const names = tools => tools.map(t=>t.name).sort();
  state.names=[];
  assert.deepEqual(await list(),[]);
  assert.equal(state.dav,0);
  state.apps.deck=state.areas.deck=state.apps.calendar=state.areas.calendar="read";
  state.names=["files_read_text","list_boards","deck_read_card","calendar_list"];
  state.revision++;
  const active = await list();
  assert.deepEqual(names(active),state.names.slice().sort());
  assert.equal(state.reads,0);
  const file=active.find(t=>t.name==="files_read_text");
  assert.equal((await call(file,{path:config.file})).data.text,state.text);
  assert.equal((await call(active.find(t=>t.name==="list_boards"))).data.boards[0].id,88);
  const card=active.find(t=>t.name==="deck_read_card"), ids={boardId:88,stackId:9,cardId:713};
  const reply=await call(card,ids);
  assert.equal(reply.data.card.title,"DEMO-CARD");
  assert.ok(reply.data.version && reply.data.boardVersion);
  assert.equal((await call(active.find(t=>t.name==="calendar_list"))).data.calendars[0].title,"DEMO-CALENDAR");
  assert.equal(statuses.length,4);
  assert(statuses.every(s=>s.includes(language==="de" ? "Lesen 4 · Ändern 0" : "Read 4 · Change 0")));
  const filtered=await list("list_boards, files_create_folder");
  assert.deepEqual(names(filtered),["list_boards"]);
  assert.equal((await call(filtered[0])).ok,true);
  assert(statuses.at(-1).includes(language==="de" ? "Lesen 1 · Ändern 0" : "Read 1 · Change 0"));
  assert(!statuses.some(s=>[config.file,config.actor,config.profile,state.text].some(secret=>s.includes(secret))));
  const broken=()=>{throw new Error("status unavailable")};
  for (const status of [broken,async ()=>broken()]) {
    const result=await card.implementation(ids,{signal:ctl.signal,status});
    assert.equal(result.data.card.title,"DEMO-CARD");
  }
  const before=state.dav;
  state.revoke();
  for(const tool of active) assert.equal((await call(tool,tool===file?{path:config.file}:tool===card?ids:{})).ok,false);
  assert.equal(state.dav,before);
  assert.deepEqual(await list(),[]);
  assert.equal(state.writes,0);
});
