// SPDX-License-Identifier: AGPL-3.0-or-later
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } = require('node:fs');
const { createHash } = require('node:crypto');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const api = require('../../plugin.cjs');
const { version, novaSpaceCore } = require('../../package.json');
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
    json(join(root, 'installation.json'), { expectedUser, version: novaSpaceCore, installedEntry: entry });
    json(join(root, 'SHA256SUMS.json'), {
      'start_local.py': hash(join(root, 'start_local.py')),
      'dist/nextcloud-local.cjs': hash(join(root, 'dist', 'nextcloud-local.cjs')),
    });
    const source = api.loadSourceSettings(folder, 'win32');
    assert.equal(source.expectedUser, expectedUser);
    assert.equal(source.coreVersion, novaSpaceCore);
    json(join(root, 'installation.json'), { expectedUser, version: '0.0.0-invalid', installedEntry: entry });
    assert.throws(() => api.loadSourceSettings(folder, 'win32'), /Kontozuordnung/);
    json(join(root, 'installation.json'), { expectedUser, version: novaSpaceCore, installedEntry: entry });
    assert.deepEqual(source.parameters.env, { PYTHONUTF8: '1', NC_MCP_TALK_SEND: 'false' });
    writeFileSync(join(root, 'start_local.py'), '# fixture intentionally changed\n');
    assert.throws(() => api.loadSourceSettings(folder, 'win32'), /Programmstand wurde verändert/);
  } finally { rmSync(folder, { recursive: true, force: true }); }
});

const source = (user = expectedUser, flag) => ({
  expectedUser: user, coreVersion: novaSpaceCore,
  parameters: { command: process.execPath, args: [join(__dirname, 'fake-core.cjs'), ...(flag ? [flag] : [])], stderr: 'ignore' },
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

test('Account route, required core and unknown control app are visible before setup', () => {
  const language = api.globalFields.serialize().fields.find(f => f.fullKey === 'language');
  const label = language.typeParams.subtitle;
  assert.ok(label.includes('NovaSpace-Konto') && label.includes('NovaSpace account'));
  assert.ok(label.includes('Connector ' + version) && label.includes('Required core ' + novaSpaceCore));
  assert.ok(label.includes('Steuer-App-Version unbekannt') && label.includes('Control app version unknown'));
  assert.ok(label.length <= 320);
});

for (const language of ['de', 'en']) {
  test('Effective offer uses listed tools after exclusions in ' + language, async () => {
    const ac = new AbortController();
    const selection = { topics: ['files','deck','calendar'], excludedTools: ['nextcloud_account','calendar_list'] };
    const session = await api.connectLocalMcp(source(), selection, ac.signal, undefined, undefined, language);
    try {
      assert.deepEqual(session.tools.map(t => t.name).sort(), ['deck_list_cards','files_search']);
      for (const tool of session.tools) {
        const labels = [];
        const output = await tool.implementation(tool.name === 'files_search' ? { query: 'private-test-query' } : {},
          { signal: ac.signal, status: label => labels.push(label), warn() {}, callId: 2 });
        assert.match(JSON.stringify(output), tool.name === 'files_search' ? /Anleitung\.txt/ : /Testkarte/);
        assert.equal(labels.length, 1);
        assert.ok(labels[0].includes('Connector ' + version));
        assert.ok(labels[0].includes((language === 'en' ? 'Core ' : 'Kern ') + novaSpaceCore));
        assert.ok(labels[0].includes(language === 'en' ? 'Files 1, Deck 1' : 'Dateien 1, Deck 1'));
        assert.doesNotMatch(labels[0], /Calendar|Kalender|Basic|Basis|private-test-query|NovaSpaceHubFixture|Anleitung|Testkarte/);
        assert.doesNotMatch(JSON.stringify(output), /Werkzeugangebot|Tools offered/);
      }
    } finally { session[Symbol.dispose](); }
  });

  test('Calendar access, simulated revocation in the same session and refreshed list in ' + language, async () => {
    const ac = new AbortController();
    const folder = home(), flag = join(folder, 'revoked');
    const connect = () => api.connectLocalMcp(source(expectedUser, flag), { topics: ['calendar'] },
      ac.signal, undefined, undefined, language);
    try {
      const session = await connect();
      assert.deepEqual(session.tools.map(t => t.name).sort(), ['calendar_list', 'nextcloud_account']);
      const calendar = session.tools.find(t => t.name === 'calendar_list');
      const labels = [];
      const ctx = { signal: ac.signal, status: label => labels.push(label), warn() {}, callId: 3 };
      const first = await calendar.implementation({}, ctx);
      assert.deepEqual(first.structuredContent.calendars, ['Testkalender']);
      assert.ok(labels.at(-1).includes(language === 'en' ? 'Calendar 1, Basic 1' : 'Kalender 1, Basis 1'));
      writeFileSync(flag, 'disabled');
      const denied = await calendar.implementation({}, ctx);
      assert.equal(denied.isError, true);
      assert.deepEqual(denied.structuredContent, { code: 'connection_disabled' });
      assert.doesNotMatch(JSON.stringify(denied), /Testkalender/);
      assert.ok(labels.at(-1).startsWith(language === 'en' ? 'Access denied.' : 'Zugriff verweigert.'));
      session[Symbol.dispose]();
      const refreshed = await connect();
      assert.deepEqual(refreshed.tools, []);
      refreshed[Symbol.dispose]();
    } finally {
      ac.abort();
      rmSync(folder, { recursive: true, force: true });
    }
  });
}
