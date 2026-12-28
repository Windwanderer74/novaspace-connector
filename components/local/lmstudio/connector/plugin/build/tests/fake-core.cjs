// SPDX-License-Identifier: AGPL-3.0-or-later
// Local test data only. This process has no Nextcloud or network dependency.
const { createInterface } = require('node:readline');
const { existsSync } = require('node:fs');
const { version } = require('../../package.json');
const revoked = () => Boolean(process.argv[2] && existsSync(process.argv[2]));
const schema = { type: 'object', additionalProperties: true };
const tools = [
  { name: 'nextcloud_account', description: 'Read synthetic account', inputSchema: schema },
  { name: 'files_search', description: 'Search synthetic files', inputSchema: schema },
  { name: 'calendar_list', description: 'List synthetic calendars', inputSchema: schema },
  { name: 'deck_list_cards', description: 'Read synthetic board', inputSchema: schema },
];

const send = (o) => process.stdout.write(JSON.stringify(o) + '\n');
const reply = (id, result) => send({ jsonrpc: '2.0', id, result });
const text = (value) => ({ structuredContent: value, content: [{ type: 'text', text: JSON.stringify(value) }] });

createInterface({ input: process.stdin, crlfDelay: Infinity }).on('line', (line) => {
  const q = JSON.parse(line);
  if (!Object.hasOwn(q, 'id')) return;
  if (q.method === 'initialize' && (q.params.clientInfo.version !== version ||
      q.params.clientInfo.name !== 'novaspace-connector')) throw new Error('Unexpected MCP client');
  if (q.method === 'initialize') return reply(q.id, { protocolVersion: q.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'local-hub-fixture', version: '1' } });
  if (q.method === 'tools/list') return reply(q.id, { tools: revoked() ? [] : tools });
  if (q.method === 'tools/call') {
    if (q.params.name === 'nextcloud_account') return reply(q.id, text({ uid: 'NovaSpaceHubFixture' }));
    if (revoked()) return reply(q.id, { ...text({ code: 'connection_disabled' }), isError: true });
    if (q.params.name === 'calendar_list') return reply(q.id, text({ calendars: ['Testkalender'] }));
    if (q.params.name === 'deck_list_cards') return reply(q.id, text({ cards: [{ id: 8, title: 'Testkarte' }] }));
    if (q.params.name === 'files_search') return reply(q.id, text({ entries: [{ fileId: '37', path: '/Fixture/Anleitung.txt' }] }));
    throw new Error('Unrequested fixture tool: ' + q.params.name);
  }
  send({ jsonrpc: '2.0', id: q.id, error: { code: -32601, message: 'Method not supported in fixture' } });
});
