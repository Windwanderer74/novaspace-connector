// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { test } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { build } from 'esbuild';

await mkdir('.sites-runtime/test', { recursive: true });
await build({
  stdin: {
    contents: `export { taskContentEditor } from './browser/task-content-editor-ui';
      export { projectDeckChecklist } from './lib/mindmap-deck-core';`,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  outfile: '.sites-runtime/test/browser-task-save-feedback.mjs',
});
const { taskContentEditor, projectDeckChecklist } = await import('../.sites-runtime/test/browser-task-save-feedback.mjs');

const ref = { boardId: 5, stackId: 20, cardId: 77 };
const binding = { version: 1, path: '/Plan.km', fileId: '42', nodeId: 'work', checklistId: 'work' };
const originalDescription = `<!-- nf-mindmap:${JSON.stringify(binding)} -->\n<!-- nf-checklist:work:start -->\n- [ ] Prüfen <!-- nf-task:check -->\n<!-- nf-checklist:work:end -->`;
const originalMap = projectDeckChecklist(
  { root: { data: { id: 'root', text: 'Projekt' }, children: [{ data: { id: 'work', text: 'Original' }, children: [] }] } },
  'work', { boardId: 5, cardId: 77, checklistId: 'work' }, [{ id: 'check', text: 'Prüfen', done: false }],
  'https://cloud.example.test/index.php/apps/deck/card/77', false,
).map;
const draft = { title: 'Rückfrage', description: 'Erst mit dem Team abstimmen.' };

function createElement(tagName) {
  return {
    tagName, style: {}, attributes: {}, children: [],
    setAttribute(name, value) { this.attributes[name] = value; },
    append(...children) { this.children.push(...children); },
  };
}

async function openEditor(failure) {
  const writes = [], callbacks = [];
  let card = { ...ref, id: ref.cardId, title: '○ Original', description: originalDescription, done: null };
  let map = structuredClone(originalMap), revision = 1;
  const client = {
    async card() { return structuredClone(card); },
    async map() { return { text: JSON.stringify(map), etag: `"v${revision}"`, fileId: binding.fileId }; },
    async saveCard(_ref, _current, title, description) {
      writes.push('deck');
      if (failure === 'deck') throw new TypeError('Verbindung vor der Deck-Bestätigung unterbrochen.');
      card = { ...card, title, description };
      return structuredClone(card);
    },
    async saveMap(_path, _etag, _fileId, text) {
      writes.push('mindmap');
      if (failure === 'mindmap') throw new TypeError('Verbindung beim Mindmap-Abgleich unterbrochen.');
      map = JSON.parse(text);
      revision++;
    },
  };
  const form = taskContentEditor({ createElement }, client, ref, saved => { callbacks.push(saved.id); }).children.find(x => x.tagName === 'form');
  const [titleLabel, descriptionLabel, submit, feedback] = form.children;
  const title = titleLabel.children[0], description = descriptionLabel.children[0];
  await setImmediate();
  assert.equal(title.value, 'Original');
  assert.equal(submit.disabled, false);
  title.value = draft.title;
  description.value = draft.description;

  return {
    submit, title, description, feedback, writes, callbacks,
    get card() { return card; },
    get map() { return map; },
    save: () => form.onsubmit({ preventDefault() {} }),
  };
}

test('the editor confirms a save only once Deck and Mindmap are both updated', async () => {
  const editor = await openEditor();
  await editor.save();
  assert.equal(editor.feedback.textContent, 'Aufgabe in Deck und Mindmap gespeichert.');
  assert.equal(editor.feedback.attributes.role, 'status');
  assert.deepEqual(editor.writes, ['deck', 'mindmap']);
  assert.deepEqual(editor.callbacks, [ref.cardId]);
  assert.match(editor.card.title, /Rückfrage/);
  assert.equal(editor.map.root.children[0].data.nfTaskContent.description, draft.description);
});

test('a connection interruption after Deck saves reports pending Mindmap sync and keeps the draft', async () => {
  const editor = await openEditor('mindmap');
  await editor.save();
  await setImmediate();
  assert.equal(editor.feedback.attributes.role, 'alert');
  assert.match(editor.feedback.textContent, /^Deck ist gespeichert; Mindmap-Abgleich offen\./);
  assert.deepEqual(editor.writes, ['deck', 'mindmap']);
  assert.deepEqual(editor.callbacks, []);
  assert.match(editor.card.title, /Rückfrage/);
  assert.deepEqual(editor.map, originalMap);
  assert.equal(editor.title.value, draft.title);
  assert.equal(editor.description.value, draft.description);
  assert.equal(editor.submit.disabled, false);
});

test('a connection interruption before Deck confirms does not report a saved task or attempt Mindmap sync', async () => {
  const editor = await openEditor('deck');
  await editor.save();
  assert.equal(editor.feedback.attributes.role, 'alert');
  assert.match(editor.feedback.textContent, /Verbindung vor der Deck-Bestätigung unterbrochen/);
  assert.doesNotMatch(editor.feedback.textContent, /gespeichert/);
  assert.deepEqual(editor.writes, ['deck']);
  assert.deepEqual(editor.callbacks, []);
  assert.equal(editor.title.value, draft.title);
  assert.equal(editor.description.value, draft.description);
  assert.equal(editor.submit.disabled, false);
});
