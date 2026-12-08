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
  bundle: true, packages: 'external', platform: 'node', format: 'esm', outfile: '.sites-runtime/test/forms-read.mjs' });
const api = await import('../.sites-runtime/test/forms-read.mjs');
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
const ocs = data => ({ body: JSON.stringify({ ocs: { meta: { status: 'ok', statuscode: 200 }, data } }) });
const identity = () => ({ status: 207, body: '<d:multistatus xmlns:d="DAV:"><d:response><d:href>/portal/remote.php/dav/</d:href><d:propstat><d:prop><d:current-user-principal><d:href>/portal/remote.php/dav/principals/users/ChatGPT/</d:href></d:current-user-principal></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>' });
const form = (permissions = ['results']) => ({ id: 8, title: 'Betriebsanfrage', permissions, hash: 'private-share-token', lockedBy: 'private-owner' });
const detail = (permissions = ['results']) => ocs(form(permissions));
const submission = (id = 7, formId = 8, text = 'Anfrage zum Pilotprojekt') => ({ id, formId, timestamp: 1700000000, userId: 'private-person', userDisplayName: 'PRIVATE', answers: [{ id: 15, submissionId: id, questionId: 3, text }] });
const page = (rows = [submission()]) => ocs({ submissions: rows, questions: [{ id: 3, formId: 8, text: 'Worum geht es?' }], filteredSubmissionsCount: rows.length });
async function rpc(adapter, method, params, scopes = ['forms:read']) {
  const factory = adapter === 'local' ? () => api.localServer(scopes) : api.createDeckMcpServer;
  const handler = createMcpHandler(factory, { legacy: 'stateless', responseMode: 'json' });
  const response = await handler.fetch(new Request(endpoint, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2025-06-18' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }), { authInfo: { token: 'test', clientId: 'test', scopes, resource: new URL(endpoint) } });
  const text = await response.text();
  return response.headers.get('content-type')?.includes('text/event-stream') ? JSON.parse(text.split('\n').find(l => l.startsWith('data:')).slice(5)) : JSON.parse(text);
}
const run = async (adapter, name, args = {}, scopes) => (await rpc(adapter, 'tools/call', { name, arguments: args }, scopes)).result;
const locator = { type: 'shared', formId: 8 };

test('Both source copies stay identical when the personal source is in the checkout', { skip: !hasLocalSource }, async () => {
  for (const name of ['mcp-forms.ts', 'nextcloud-forms-read.ts']) assert.equal(await readFile(`lib/${name}`, 'utf8'), await readFile(`${local}/lib/${name}`, 'utf8'));
});

test('Forms is not a default OAuth grant', () => {
  assert.doesNotMatch(api.normalizeScope(null), /forms:read/);
});

test('Old policy snapshots stay usable and keep Forms switched off', () => {
  const p = api.inheritedPolicy();
  const areas = Object.fromEntries(api.CONNECTION_FUNCTIONS.areas.map(area => [area.id, p.apps[area.app]]));
  delete p.apps.forms;
  delete areas.forms;
  const next = api.parseConnectionPolicy({ ...p, version: 2, functions: { version: 1, catalogue: 'a'.repeat(64), areas, allowedTools: ['deck_read_card'] } });
  assert.equal(next.apps.deck, p.apps.deck);
  assert.equal(next.apps.forms, 'off');
  assert.equal(next.functions.areas.forms, 'off');
  assert.deepEqual(next.functions.allowedTools, ['deck_read_card']);
  assert.throws(() => api.parseConnectionPolicy({ ...p, apps: { ...p.apps, forms: 'write' } }));
});

test('Online function permission is rechecked and withdrawal stops before any Forms request', async () => {
  const p = api.inheritedPolicy();
  p.apps.forms = 'read';
  const selection = { version: 1, catalogue: api.CONNECTION_FUNCTIONS.hash, areas: Object.fromEntries(api.CONNECTION_FUNCTIONS.areas.map(area => [area.id, p.apps[area.app]])), allowedTools: ['forms_list'] };
  const principal = { ...testPrincipal, scopes: ['forms:read'] };
  const status = async (policy) => {
    const body = await registryResponse('active').json();
    body.ocs.data.connection.accessPolicy = { ...p, version: 2, functions: policy };
    return { body: JSON.stringify(body) };
  };
  prepare(await status(selection), identity(), ocs([form()]));
  const invoke = () => api.withGatewayPrincipal(principal, () => run('online', 'forms_list'));
  assert.equal((await invoke()).structuredContent.forms[0].formId, 8);
  assert.match(calls[0].url.pathname, /\/registry\/status$/);
  prepare(await status({ ...selection, allowedTools: [] }));
  const denied = await invoke();
  assert.equal(denied.structuredContent.outcome, 'function_access_disabled');
  assert.equal(calls.length, 1);
});

for (const adapter of hasLocalSource ? ['online', 'local'] : ['online']) {
  test(`${adapter}: selected tool catalogue and explicit scope`, async () => {
    prepare();
    const catalogue = (await rpc(adapter, 'tools/list', {})).result.tools.filter(t => t.name.startsWith('forms_'));
    assert.deepEqual(catalogue.map(t => t.name).sort(), ['forms_list','forms_list_submissions','forms_read_submission']);
    assert.ok(catalogue.every(t => t.annotations.readOnlyHint));
    if (adapter === 'local') assert.equal((await rpc(adapter, 'tools/list', {}, ['deck:read'])).result.tools.filter(t => t.name.startsWith('forms_')).length, 0);
    else assert.equal((await run(adapter, 'forms_list', {}, ['deck:read'])).isError, true);
    assert.equal(calls.length, 0);
  });

  test(`${adapter}: Forms -> incoming summary -> one matching response`, async () => {
    prepare(identity(), ocs([form()]));
    const listing = await run(adapter, 'forms_list', { type: 'shared' });
    assert.deepEqual(listing.structuredContent.forms, [{ formId: 8, title: 'Betriebsanfrage', titleTruncated: false, resultsIndicated: true }]);
    assert.doesNotMatch(JSON.stringify(listing), /private-share|private-owner/);
    assert.equal(calls[1].url.searchParams.get('type'), 'shared');
    prepare(identity(), ocs([form()]), detail(), page());
    const summary = await run(adapter, 'forms_list_submissions', locator);
    assert.deepEqual(summary.structuredContent.submissions, [{ submissionId: 7, timestamp: 1700000000, offset: 0, answerCount: 1 }]);
    assert.doesNotMatch(JSON.stringify(summary), /Pilotprojekt|private-person|PRIVATE/);
    prepare(identity(), ocs([form()]), detail(), page());
    const result = await run(adapter, 'forms_read_submission', { ...locator, submissionId: 7, offset: 0 });
    assert.deepEqual(result.structuredContent.answers, [{ questionId: 3, question: 'Worum geht es?', text: 'Anfrage zum Pilotprojekt', truncated: false }]);
    assert.doesNotMatch(JSON.stringify(result), /PRIVATE|private-person|test-only/);
    assert.equal(calls[3].url.pathname, '/portal/ocs/v2.php/apps/forms/api/v3/forms/8/submissions');
    assert.equal(calls[3].url.searchParams.get('limit'), '1');
    assert.equal(calls[3].options.redirect, 'manual');
    assert.ok(calls.every(call => ['GET','PROPFIND'].includes(call.options.method)));
  });

  test(`${adapter}: missing or removed native results access prevents the downstream request`, async () => {
    for (const rows of [[form(['submit'])], []]) {
      prepare(identity(), ocs(rows));
      const r = await run(adapter, 'forms_read_submission', { ...locator, submissionId: 7, offset: 0 });
      assert.equal(r.isError, true);
      assert.equal(calls.length, 2);
    }
    prepare(identity(), ocs([form()]), detail(), { status: 403, body: 'private-403-content' });
    const denied = await run(adapter, 'forms_list_submissions', locator);
    assert.equal(denied.isError, true);
    assert.doesNotMatch(JSON.stringify(denied), /private-403/);
  });

  test(`${adapter}: own submission is not an explicit native results grant`, async () => {
    prepare(identity(), ocs([form(['submit', 'results'])]), detail(['submit']));
    const denied = await run(adapter, 'forms_read_submission', { ...locator, submissionId: 7, offset: 0 });
    assert.equal(denied.isError, true);
    assert.equal(calls.length, 3);
    assert.equal(calls[2].url.pathname, '/portal/ocs/v2.php/apps/forms/api/v3/forms/8');
    assert.ok(!calls.some(call => call.url.pathname.endsWith('/submissions')));
  });

  test(`${adapter}: stale offset, wrong form, malformed OCS and redirects do not disclose input`, async () => {
    for (const reply of [page([submission(9)]), page([submission(7, 9)]), { body: 'PRIVATE' }, { status: 302, body: 'PRIVATE', headers: { location: 'https://elsewhere.example.test' } }]) {
      prepare(identity(), ocs([form()]), detail(), reply);
      const r = await run(adapter, 'forms_read_submission', { ...locator, submissionId: 7, offset: 0 });
      assert.equal(r.isError, true);
      assert.doesNotMatch(JSON.stringify(r), /PRIVATE|Pilotprojekt/);
      assert.equal(calls.length, 4);
    }
  });
}
