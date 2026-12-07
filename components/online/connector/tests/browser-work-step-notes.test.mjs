// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { test } from 'node:test';
import { build } from 'esbuild';

await mkdir('.sites-runtime/test', { recursive: true });
await build({
  stdin: {
    contents: `export { cardPlanningNotes, planningNotesView } from './browser/linked-card-notes';
      export { browserWorkStepClient } from './browser/work-step-client';`,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  outfile: '.sites-runtime/test/browser-work-step-notes.mjs',
});
const { browserWorkStepClient, cardPlanningNotes, planningNotesView } = await import('../.sites-runtime/test/browser-work-step-notes.mjs');

const binding = { version: 1, path: '/Plan.km', fileId: '42', nodeId: 'work', checklistId: 'work' };
const marker = `<!-- nf-mindmap:${JSON.stringify(binding)} -->`;

test('ordinary notes stay visible on both sides of managed card sections', () => {
  const description = [
    'Frühere Abstimmung',
    marker,
    '## Checkliste\n\n<!-- nf-checklist:work:start -->\n- [ ] Prüfen\n<!-- nf-checklist:work:end -->',
    '## Aufgabenbeschreibung\n\n<!-- nf-task-content:start -->\nGemeinsamer Aufgabentext\n<!-- nf-task-content:end -->',
    'Neue Planungsnotiz',
  ].join('\n\n');
  assert.deepEqual(cardPlanningNotes(description, binding).split('\n').filter(Boolean), ['Frühere Abstimmung', 'Neue Planungsnotiz']);
  assert.equal(cardPlanningNotes('Eigenständige Notiz', binding), 'Eigenständige Notiz');
});

test('an unfinished managed section is not silently treated as a planning note', () => {
  assert.throws(
    () => cardPlanningNotes(`${marker}\n<!-- nf-task-content:start -->\nUnvollständiger Abschnitt`, binding),
    /nicht eindeutig getrennt/,
  );
});

test('the planning note view preserves punctuation and line breaks as text', () => {
  const doc = {
    createElement(tagName) {
      return {
        tagName, style: {}, attributes: {}, children: [],
        setAttribute(name, value) { this.attributes[name] = value; },
        append(...nodes) { this.children.push(...nodes); },
      };
    },
  };
  const notes = 'Entwurf < Version 2\nTermin & Rückfrage';
  const section = planningNotesView(doc, notes);
  assert.equal(section.attributes['aria-label'], 'Weitere Kartennotizen');
  assert.equal(section.children[0].textContent, 'Weitere Kartennotizen');
  assert.equal(section.children[1].textContent, notes);
});

const base = '/index.php/apps/deck/api/v1.0';
const boardsPath = `${base}/boards`;
const stacksPath = `${boardsPath}/5/stacks`;
const cardsPath = `${stacksPath}/20/cards`;
const board = { id: 5, title: 'Projekt', permissions: { PERMISSION_EDIT: true } };
const stack = { id: 20, boardId: 5, title: 'Anfang' };

function fixture(boards = [board], stacks = [stack]) {
  const calls = [];
  const reads = [];
  const client = {
    async card(ref) {
      reads.push(ref);
      return { id: ref.cardId, stackId: ref.stackId, title: 'Nachgelesen', description: 'Vollständige Notiz' };
    },
  };
  const request = async (url, options) => {
    calls.push({ url, options });
    if (url === boardsPath) return Response.json(boards);
    if (url === stacksPath) return Response.json(stacks);
    if (url === cardsPath && options?.method === 'POST') return Response.json({ id: 90, stackId: 20 });
    throw new Error(`Unexpected fixture request: ${url}`);
  };
  return { work: browserWorkStepClient(client, request, base, 'fixture-user'), calls, reads };
}

test('a writable board and its active start list are accepted without writes', async () => {
  const { work, calls } = fixture();
  await work.target(5, 20);
  assert.deepEqual(calls, [{ url: boardsPath, options: undefined }, { url: stacksPath, options: undefined }]);
});

test('a read-only board, archived board or removed start list cannot be chosen', async () => {
  for (const [boards, stacks] of [
    [[{ ...board, permissions: { PERMISSION_EDIT: false } }], [stack]],
    [[{ ...board, archived: true }], [stack]],
    [[board], [{ ...stack, deletedAt: 123 }]],
    [[board], [{ ...stack, boardId: 6 }]],
  ]) {
    const { work, calls } = fixture(boards, stacks);
    await assert.rejects(work.target(5, 20), /Beschreibbares Board oder Anfangsspalte nicht bestätigt/);
    assert.ok(calls.every(call => !call.options?.method));
  }
});

test('card lookup keeps order and location, skips deleted cards and reads missing descriptions', async () => {
  const { work, reads } = fixture([board], [
    { ...stack, cards: [{ id: 1, title: 'Bekannt', description: 'Vorhanden' }, { id: 2, title: 'Entfernt', deletedAt: 123 }] },
    { id: 21, boardId: 5, title: 'Weiter', cards: [{ id: 3, title: 'Kurzansicht' }] },
    { id: 22, boardId: 5, title: 'Leer', cards: null },
  ]);
  assert.deepEqual(await work.cards(5), [
    { id: 1, stackId: 20, title: 'Bekannt', description: 'Vorhanden' },
    { id: 3, stackId: 21, title: 'Nachgelesen', description: 'Vollständige Notiz' },
  ]);
  assert.deepEqual(reads, [{ boardId: 5, stackId: 21, cardId: 3 }]);
});

test('a work step creates one card in the chosen list with its original text', async () => {
  const { work, calls } = fixture();
  await work.target(5, 20);
  assert.deepEqual(await work.createCard(5, 20, 'Rückfrage', 'Erst mit dem Team abstimmen.'), { id: 90, stackId: 20 });
  const writes = calls.filter(call => call.options?.method === 'POST');
  assert.equal(writes.length, 1);
  assert.equal(writes[0].url, cardsPath);
  assert.deepEqual(JSON.parse(writes[0].options.body), {
    title: 'Rückfrage', description: 'Erst mit dem Team abstimmen.', type: 'plain', owner: 'fixture-user', order: 999,
  });
});
