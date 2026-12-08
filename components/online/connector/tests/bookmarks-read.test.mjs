// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { build } from 'esbuild';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { registryConfig, registryResponse, testPrincipal } from './platform-registry-fixture.mjs';

const local = '../../local/lmstudio/nextcloud-local-candidate';
const hasLocalSource = existsSync(`${local}/src/local.ts`);
await mkdir('.sites-runtime/test', { recursive: true });
await build({ stdin: { contents: `
export {createDeckMcpServer} from './lib/mcp';
export {setDeckRuntimeConfig} from './lib/runtime-config';
export {normalizeScope} from './lib/oauth';
export {withGatewayPrincipal} from './lib/platform-registry';
export {inheritedPolicy,parseConnectionPolicy} from './lib/connection-policy';
export {CONNECTION_FUNCTIONS} from './lib/connection-functions';
${hasLocalSource ? `export {localServer} from '${local}/src/local';
export {setDeckRuntimeConfig as localConfig} from '${local}/lib/runtime-config';` : ''}`, resolveDir: process.cwd(), loader: 'ts' },
  bundle: true, packages: 'external', platform: 'node', format: 'esm', outfile: '.sites-runtime/test/bookmarks-read.mjs' });
const api = await import('../.sites-runtime/test/bookmarks-read.mjs');
const endpoint = 'https://connector.example.test/deck-mcp';
const config = { NEXTCLOUD_BASE_URL: 'https://cloud.example.test/portal', NEXTCLOUD_LOGIN_NAME: 'service', NEXTCLOUD_APP_PASSWORD: 'test-only', OAUTH_SIGNING_SECRET: 'test-signing-key-not-for-production-12345', CONNECTOR_PUBLIC_ORIGIN: 'https://connector.example.test', CONNECTOR_ALLOWED_EMAIL: 'owner@example.test' };
api.setDeckRuntimeConfig({ ...config, ...registryConfig });
api.localConfig?.(config);
const baseFetch = globalThis.fetch;
let calls, replies;
globalThis.fetch = async (url, options) => {
  calls.push({ url: new URL(url), options });
  const reply = replies.shift();
  assert.ok(reply, 'Unexpected request');
  return new Response(reply.body, { status: reply.status ?? 200, headers: reply.headers ?? { 'Content-Type': 'application/json' } });
};
after(() => { globalThis.fetch = baseFetch; });
function prepare(...responses) { calls = []; replies = responses; }
const identity = () => ({ status: 207, body: '<d:multistatus xmlns:d="DAV:"><d:response><d:href>/portal/remote.php/dav/</d:href><d:propstat><d:prop><d:current-user-principal><d:href>/portal/remote.php/dav/principals/users/ChatGPT/</d:href></d:current-user-principal></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>' });
async function rpc(adapter, method, params, scopes = ['bookmarks:read']) {
  const factory = adapter === 'local' ? () => api.localServer(scopes) : api.createDeckMcpServer;
  const handler = createMcpHandler(factory, { legacy: 'stateless', responseMode: 'json' });
  const response = await handler.fetch(new Request(endpoint, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2025-06-18' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }), { authInfo: { token: 'test', clientId: 'test', scopes, resource: new URL(endpoint) } });
  const text = await response.text();
  return response.headers.get('content-type')?.includes('text/event-stream') ? JSON.parse(text.split('\n').find(l => l.startsWith('data:')).slice(5)) : JSON.parse(text);
}
const run = async (adapter, name, args = {}, scopes) => (await rpc(adapter, 'tools/call', { name, arguments: args }, scopes)).result;
const row = { id: 8, title: 'Projektlinks', url: 'https://example.test/handbuch',
  target: 'https://example.test/handbuch', tags: ['projekt'], folders: [21, 99],
  userId: 'private-owner', htmlContent: '<p>PRIVATE-MATERIAL</p>', archivedFile: 5521 };
const bookmarks = (...data) => ({ body: JSON.stringify({ status: 'success', data }) });

test('Bookmark source copies match on both Connector paths', { skip: !hasLocalSource }, async () => {
  for (const name of ['mcp-bookmarks.ts', 'nextcloud-bookmarks-read.ts']) {
    assert.equal(await readFile(`lib/${name}`, 'utf8'), await readFile(`${local}/lib/${name}`, 'utf8'));
  }
});

test('Legacy app and tool snapshots grant nothing for Bookmarks', () => {
  assert.doesNotMatch(api.normalizeScope(null), /bookmarks:read/);
  const old = api.inheritedPolicy();
  assert.equal(old.apps.bookmarks, 'off');
  delete old.apps.bookmarks;
  const areas = Object.fromEntries(api.CONNECTION_FUNCTIONS.areas
    .filter(area => area.id !== 'bookmarks').map(area => [area.id, old.apps[area.app]]));
  const parsed = api.parseConnectionPolicy({ ...old, version: 2, functions: { version: 1,
    catalogue: 'a'.repeat(64), areas, allowedTools: ['forms_list'] } });
  assert.equal(parsed.apps.bookmarks, 'off');
  assert.equal(parsed.functions.areas.bookmarks, 'off');
  assert.deepEqual(parsed.functions.allowedTools, ['forms_list']);
  assert.throws(() => api.parseConnectionPolicy({ ...old, apps: { ...old.apps, bookmarks: 'write' } }));
});

test('Existing online connection requires app access and the exact Bookmarks tool grant on each call', async () => {
  const p = api.inheritedPolicy();
  const functions = { version: 1, catalogue: api.CONNECTION_FUNCTIONS.hash,
    areas: { ...Object.fromEntries(api.CONNECTION_FUNCTIONS.areas.map(area => [area.id, p.apps[area.app]])), bookmarks: 'read' },
    allowedTools: ['bookmarks_search'] };
  const principal = { ...testPrincipal, scopes: ['bookmarks:read'] };
  const invoke = () => api.withGatewayPrincipal(principal, () => run('online', 'bookmarks_search', { query: 'Projekt' }));
  const status = async (mode, choice) => {
    const body = await registryResponse('active').json();
    body.ocs.data.connection.accessPolicy = { ...p, apps: { ...p.apps, bookmarks: mode }, version: 2, functions: choice };
    return { body: JSON.stringify(body) };
  };
  prepare(await status('off', functions));
  assert.equal((await invoke()).structuredContent.outcome, 'app_access_disabled');
  assert.equal(calls.length, 1);
  prepare(await status('read', functions), identity(), bookmarks(row));
  assert.equal((await invoke()).structuredContent.bookmarks[0].bookmarkId, 8);
  prepare(await status('read', { ...functions, allowedTools: [] }));
  assert.equal((await invoke()).structuredContent.outcome, 'function_access_disabled');
  assert.equal(calls.length, 1);
});

for (const adapter of hasLocalSource ? ['online', 'local'] : ['online']) {
  test(`${adapter}: read-only tool and scope boundaries`, async () => {
    prepare();
    const tools = (await rpc(adapter, 'tools/list', {})).result.tools.filter(tool => tool.name.startsWith('bookmarks_'));
    assert.equal(tools.length, 1);
    assert.equal(tools[0].annotations.readOnlyHint, true);
    assert.equal(tools[0].annotations.openWorldHint, false);
    if (adapter === 'local') assert.equal((await rpc(adapter, 'tools/list', {}, ['deck:read'])).result.tools.some(t => t.name === 'bookmarks_search'), false);
    else assert.equal((await run(adapter, 'bookmarks_search', { query: 'Projekt' }, ['deck:read'])).isError, true);
    assert.equal((await run(adapter, 'bookmarks_search')).isError, true);
    assert.equal((await run(adapter, 'bookmarks_search', { folderId: 0 })).isError, true);
    assert.equal((await run(adapter, 'bookmarks_search', { query: 'x', page: -1 })).isError, true);
    assert.equal(calls.length, 0);
  });

  test(`${adapter}: searches native account with filters, returns scoped metadata only, never visits the target`, async () => {
    prepare(identity(), bookmarks(row));
    const r = await run(adapter, 'bookmarks_search', { query: 'Projekt & Meer', tag: 'projekt', folderId: 21, limit: 1 });
    assert.equal(r.isError, undefined, JSON.stringify(r));
    assert.deepEqual(r.structuredContent.bookmarks, [
      { bookmarkId: 8, title: 'Projektlinks', url: 'https://example.test/handbuch', tags: ['projekt'], textTruncated: false },
    ]);
    assert.equal(r.structuredContent.folderId, 21);
    assert.equal(r.structuredContent.nextPage, 1);
    assert.doesNotMatch(JSON.stringify(r), /private-owner|PRIVATE-MATERIAL|5521|"folders"/);
    assert.equal(calls.length, 2);
    assert.equal(calls[1].url.origin, 'https://cloud.example.test');
    assert.equal(calls[1].url.pathname, '/portal/index.php/apps/bookmarks/public/rest/v2/bookmark');
    assert.deepEqual(Object.fromEntries(calls[1].url.searchParams), { page: '0', limit: '1', deleted: '0', recursive: '0', 'search[]': 'Projekt & Meer', 'tags[]': 'projekt', folder: '21' });
    assert.equal(calls[1].options.redirect, 'manual');
    assert.equal(calls[1].options.method, 'GET');
    prepare(identity(), bookmarks());
    assert.equal((await run(adapter, 'bookmarks_search', { folderId: 21, page: 1 })).structuredContent.nextPage, null);
  });

  test(`${adapter}: excluded link types, credentials and limits never become actionable output`, async () => {
    const cases = ['', 'javascript:1', 'file:///secret', 'https://user:pass@example.test/page', 'https://example.test/' + 'a'.repeat(2050)];
    prepare(identity(), bookmarks(...cases.map((url, i) => ({ ...row, id: i + 1, url }))));
    const r = await run(adapter, 'bookmarks_search', { query: 'Projekt' });
    assert.equal(r.structuredContent.bookmarks.length, cases.length);
    assert.ok(r.structuredContent.bookmarks.every(item => item.url === null));
    assert.doesNotMatch(JSON.stringify(r), /javascript:|file:\/\/\/|user:pass/);
  });

  test(`${adapter}: denied folder, redirect, malformed results, duplicate and out-of-scope item fail closed`, async () => {
    for (const reply of [
      { status: 400, body: '{"status":"error"}' },
      { status: 302, body: '', headers: { Location: 'https://example.test/elsewhere' } },
      { status: 200, body: '{"status":"error","data":[]}' },
      { status: 200, body: '<html>login</html>' },
      bookmarks({ ...row, folders: [99] }),
      bookmarks(row, row),
      bookmarks({ ...row, deleted: true }),
    ]) {
      prepare(identity(), reply);
      assert.equal((await run(adapter, 'bookmarks_search', { folderId: 21 })).isError, true);
      assert.equal(calls.length, 2);
    }
  });
}
