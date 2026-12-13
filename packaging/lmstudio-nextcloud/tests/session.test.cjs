// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./fixture.cjs");
const plugin = require("../dist/index.cjs");

function open(config, ctl = new AbortController()) {
  return plugin.toolsProvider({
    abortSignal: ctl.signal,
    getPluginConfig: () => ({ get: key => config[key] }),
  });
}
function read(tool, params = {}) {
  return tool.implementation(params, { signal: new AbortController().signal });
}
function denied(result) {
  assert.deepEqual(Object.keys(result).sort(), ["message", "ok"]);
  assert.equal(result.ok, false);
}

test("SDK registers provider, disabled configuration starts no connector", async () => {
  let registered;
  await plugin.main({ withConfigSchematics: schema => assert.ok(schema), withToolsProvider: cb => { registered = cb; } });
  assert.equal(registered, plugin.toolsProvider);
  assert.deepEqual(await open({ enabled: false }), []);
});
test("reject ambiguous paths and WSL options", async () => {
  for (const file of ["/a/../b.txt", "a.txt", "//b.txt", "/b.txt\n", "/b.php", "/a\\b.txt"]) {
    await assert.rejects(open({ enabled: true, actor: "test", profile: "/tmp/example", file }), /TXT-Pfad/);
  }
  assert.deepEqual(plugin.wslArgs("Ubuntu-24.04"), ["--distribution", "Ubuntu-24.04", "--exec"]);
  assert.equal(plugin.wslNode(""), "node");
  assert.equal(plugin.wslNode("/opt/project/bin/node"), "/opt/project/bin/node");
  for (const name of ["--exec", "../node", "/usr/bin/node -v", "/a/../node", "/bin/sh"]) {
    assert.throws(() => plugin.wslNode(name));
  }
  for (const name of ["", "--exec", "foo bar", "foo;echo", "a\nb"]) assert.throws(() => plugin.wslArgs(name));
});
test("one fixed file, no override, then revoke just the function in the same MCP session", async t => {
  const { state, config, ctl } = await fixture(t);
  const tools = await open(config, ctl);
  assert.deepEqual(tools.map(x => x.name), ["files_read_text"]);
  const tool = tools[0];
  assert.throws(() => tool.checkParameters({ path: "/other.txt" }));
  denied(await read(tool, { path: "/other.txt" }));
  assert.equal(state.reads, 0);
  assert.deepEqual(await read(tool), { ok: true, text: state.text });
  assert.equal(state.reads, 1);
  const { checks, dav } = state;
  state.revoke();
  denied(await read(tool));
  assert.ok(state.checks > checks);
  assert.equal(state.dav, dav);
  assert.equal(state.reads, 1);
  ctl.abort();
  denied(await read(tool));
});
test("a change during GET suppresses even the received content", async t => {
  const { state, config, ctl } = await fixture(t);
  const [tool] = await open(config, ctl);
  state.revokeDuringRead = true;
  denied(await read(tool));
  assert.equal(state.reads, 1);
  assert.equal(state.allowed, false);
});
test("repeated model calls never replay old text or use DAV after revocation", async t => {
  const { state, config, ctl } = await fixture(t);
  const [tool] = await open(config, ctl);
  for (let n = 0; n < 2; n++) assert.deepEqual(await read(tool), {ok:true, text:state.text});
  assert.equal(state.reads,2);
  const {dav,checks} = state;
  state.revoke();
  for (let n = 0; n < 5; n++) denied(await read(tool));
  assert.equal(state.reads,2);
  assert.equal(state.dav,dav);
  assert.ok(state.checks >= checks + 5);
  ctl.abort();
});
test("revoked connection prevents DAV even if the tool stays selected", async t => {
  const { state, config, ctl } = await fixture(t);
  const [tool] = await open(config, ctl);
  const dav = state.dav;
  state.active = false;
  denied(await read(tool));
  assert.equal(state.dav, dav);
});
test("no cached result if the Nextcloud file share disappears", async t => {
  const { state, config, ctl } = await fixture(t);
  const [tool] = await open(config, ctl);
  assert.deepEqual(await read(tool), { ok: true, text: state.text });
  state.hidden = true;
  denied(await read(tool));
  assert.equal(state.reads, 1);
});
test("wrong expected account cannot disclose file contents to the model", async t => {
  const { config, ctl } = await fixture(t);
  const [tool] = await open({ ...config, actor: "different-user" }, ctl);
  denied(await read(tool));
});
test("failed pairing reveals no profile path in the SDK error", async t => {
  const { state, config, ctl } = await fixture(t);
  state.active = false;
  await assert.rejects(open(config, ctl), error =>
    error.message.startsWith("Kein Start.") && !error.message.includes(config.profile));
  assert.equal(state.dav, 0);
});
