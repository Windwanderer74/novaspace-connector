// SPDX-License-Identifier: AGPL-3.0-or-later
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } = require('node:fs');
const { createHash } = require('node:crypto');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const api = require('../../plugin.cjs');
const { TextPassages } = require('../../source/textPassages.cjs');

const home = () => mkdtempSync(join(tmpdir(), 'novaspace-hub-fixture-'));
const hash = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const json = (p, value) => writeFileSync(p, JSON.stringify(value));
const expectedUser = 'NovaSpaceHubFixture';

test('Plugin entry registers its existing configuration and provider with the SDK', async () => {
  const seen = [];
  await api.main({ withConfigSchematics: (x) => seen.push(x), withToolsProvider: (x) => seen.push(x) });
  assert.deepEqual(seen, [api.configSchematics, api.toolsProvider]);
});

test('An absent core and an unsupported platform cannot start a real connection', () => {
  const folder = home();
  try {
    mkdirSync(join(folder, '.lmstudio'));
    json(join(folder, '.lmstudio', 'mcp.json'), { mcpServers: {} });
    assert.throws(() => api.loadSourceSettings(folder, 'win32'), /MCP-Startweg fehlt/);
    assert.throws(() => api.loadSourceSettings(folder, 'linux'), /Windows/);
  } finally { rmSync(folder, { recursive: true, force: true }); }
});

test('Windows setup highlights the right core, drops inherited secrets and detects file drift', () => {
  const folder = home();
  try {
    mkdirSync(join(folder, '.lmstudio'));
    const root = join(folder, 'fake-core');
    mkdirSync(join(root, 'dist'), { recursive: true });
    writeFileSync(join(root, 'start_local.py'), '# not executed in this test\n');
    writeFileSync(join(root, 'dist', 'nextcloud-local.cjs'), '// not executed in this test\n');
    const entry = { command: 'python.exe', args: ['-u', join(root, 'start_local.py')], env: { NC_MCP_APP_PASSWORD: 'test-fixture-not-a-secret' } };
    json(join(folder, '.lmstudio', 'mcp.json'), { mcpServers: { 'nextcloud-novaspace': entry } });
    json(join(root, 'local.json'), { expectedUser, baseUrl: 'https://novaspace.info' });
    json(join(root, 'installation.json'), { expectedUser, version: '1.37.3-local.2', installedEntry: entry });
    json(join(root, 'SHA256SUMS.json'), {
      'start_local.py': hash(join(root, 'start_local.py')),
      'dist/nextcloud-local.cjs': hash(join(root, 'dist', 'nextcloud-local.cjs')),
    });
    const source = api.loadSourceSettings(folder, 'win32');
    assert.equal(source.expectedUser, expectedUser);
    assert.deepEqual(source.parameters.env, { PYTHONUTF8: '1', NC_MCP_TALK_SEND: 'false' });
    writeFileSync(join(root, 'start_local.py'), '# fixture intentionally changed\n');
    assert.throws(() => api.loadSourceSettings(folder, 'win32'), /Programmstand wurde verändert/);
  } finally { rmSync(folder, { recursive: true, force: true }); }
});

const source = (user = expectedUser) => ({
  expectedUser: user,
  parameters: { command: process.execPath, args: [join(__dirname, 'fake-core.cjs')], stderr: 'ignore' },
});

test('Real stdio protocol with a synthetic core preserves account checks and the selected tools', async () => {
  const abort = new AbortController();
  const session = await api.connectLocalMcp(source(), { topics: ['files'] }, abort.signal);
  try {
    const search = session.tools.find((x) => x.name === 'files_search');
    assert.ok(search);
    assert.ok(!session.tools.some((x) => x.name === 'deck_list_cards'));
    const ctx = { signal: abort.signal, status() {}, warn() {}, callId: 1 };
    const result = await search.implementation({ query: 'Anleitung' }, ctx);
    assert.match(JSON.stringify(result), /Anleitung\.txt/);
    session[Symbol.dispose]();
    await assert.rejects(() => search.implementation({}, ctx), /beendet/);
  } finally { session[Symbol.dispose](); }
});

test('A mismatching synthetic account fails closed during the handshake', async () => {
  const abort = new AbortController();
  await assert.rejects(() => api.connectLocalMcp(source('OtherFixture'), { topics: ['files'] }, abort.signal), /Zugang nicht gestartet/);
});

test('The bundled text module loads and accepts a verified HTML read', () => {
  const path = '/Fixture/Leseprobe.html.txt';
  const module = new TextPassages(expectedUser);
  const result = module.observe(path, { structuredContent: {
    account: expectedUser, path, fileId: '21', etag: '"test-etag"', versionVerified: true, text: '<p>Beispieltext</p>',
  }, content: [] });
  assert.match(JSON.stringify(result), /Beispieltext/);
  assert.ok(!result.isError);
  module.clear();
});
