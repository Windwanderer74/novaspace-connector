// SPDX-License-Identifier: AGPL-3.0-or-later
// Local test data only. This process has no Nextcloud or network dependency.
const { createInterface } = require('node:readline');
const schema = { type: 'object', additionalProperties: true };
const tools = [
  { name: 'nextcloud_account', description: 'Read synthetic account', inputSchema: schema },
  { name: 'files_search', description: 'Search synthetic files', inputSchema: schema },
  { name: 'deck_list_cards', description: 'Read synthetic board', inputSchema: schema },
];

const send = (o) => process.stdout.write(JSON.stringify(o) + '\n');
const reply = (id, result) => send({ jsonrpc: '2.0', id, result });
const text = (value) => ({ structuredContent: value, content: [{ type: 'text', text: JSON.stringify(value) }] });

createInterface({ input: process.stdin, crlfDelay: Infinity }).on('line', (line) => {
  const q = JSON.parse(line);
  if (!Object.hasOwn(q, 'id')) return;
  if (q.method === 'initialize') return reply(q.id, { protocolVersion: q.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'local-hub-fixture', version: '1' } });
  if (q.method === 'tools/list') return reply(q.id, { tools });
  if (q.method === 'tools/call') {
    if (q.params.name === 'nextcloud_account') return reply(q.id, text({ uid: 'NovaSpaceHubFixture' }));
    if (q.params.name === 'files_search') return reply(q.id, text({ entries: [{ fileId: '37', path: '/Fixture/Anleitung.txt' }] }));
    throw new Error('Unrequested fixture tool: ' + q.params.name);
  }
  send({ jsonrpc: '2.0', id: q.id, error: { code: -32601, message: 'Method not supported in fixture' } });
});
