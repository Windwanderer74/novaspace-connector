// SPDX-License-Identifier: AGPL-3.0-or-later
'use strict';

const { test, mock } = require('node:test');
const assert = require('node:assert/strict');
const { setImmediate: next } = require('node:timers/promises');
const grants = require('../../source/leserechte.cjs');

// Keep profile discovery in memory while loading the actual plugin and SDK.
const profile = 'a8'.repeat(12);
const prefix = 'ns' + profile + '_';
const stub = mock.method(grants, 'profileKey', () => profile);
let api;
try {
  api = require('../../plugin.cjs');
} finally {
  stub.mock.restore();
}

const topics = [...api.MAIN_TOPICS, ...api.EXTENSIONS];
const catalog = [...api.KNOWN_TOOLS].map(name => ({ name }));

function config(values) {
  const fields = Object.entries(values).map(([key, value]) => [prefix + key, value]);
  return api.configSchematics.buildPartialConfig(Object.fromEntries(fields));
}

function controller(input, language, ac = new AbortController()) {
  return {
    abortSignal: ac.signal,
    getPluginConfig: schema => schema.parse(input),
    getGlobalPluginConfig: schema => schema.parse(schema.buildPartialConfig({ language })),
  };
}

// The only session factory returns local names with no executable tools.
async function select(input, language) {
  const ac = new AbortController();
  const languages = [];
  let closed = 0;
  let tools;
  try {
    tools = await api.provideSelectedTools(controller(input, language, ac), async (selection, signal, lang) => {
      languages.push(lang);
      return {
        tools: api.selectTools(catalog, selection),
        [Symbol.dispose]() { closed++; },
      };
    });
  } finally {
    ac.abort();
  }
  assert.deepEqual(languages, tools.length ? [language] : []);
  assert.equal(closed, languages.length);
  return tools.map(tool => tool.name);
}

test('Registration exposes 24 chat settings and one global language selector', async () => {
  const seen = [];
  await api.main({
    withConfigSchematics: schema => seen.push(schema),
    withGlobalConfigSchematics: schema => seen.push(schema),
    withToolsProvider: provider => seen.push(provider),
  });
  assert.deepEqual(seen, [api.globalFields, api.configSchematics, api.toolsProvider]);
  const global = api.globalFields.serialize().fields;
  assert.equal(global.length, 1);
  assert.equal(global[0].fullKey, 'language');
  assert.equal(global[0].defaultValue, 'de');
  assert.deepEqual(global[0].typeParams.options.map(o => [o.value, o.displayName]),
    [['de', 'Deutsch'], ['en', 'English']]);

  const fields = api.configSchematics.serialize().fields;
  assert.equal(fields.length, 24);
  assert.equal(topics.length, 22);
  assert.deepEqual(fields.filter(f => f.typeKey === 'boolean' && f.defaultValue === false)
    .map(f => f.fullKey).sort(), topics.map(key => prefix + key).sort());
  for (const [key, title] of [['extraTools', 'Tools hinzufügen'], ['excludedTools', 'Tools ausschließen']]) {
    const field = fields.find(f => f.fullKey === prefix + key);
    assert.equal(field.typeKey, 'stringArray');
    assert.deepEqual(field.defaultValue, []);
    assert.equal(field.typeParams.displayName, title);
    assert.ok([...title].length <= 18);
  }
  for (const field of fields) {
    assert.match(field.typeParams.subtitle, /^[^·]+ · .+ \/ .+$/);
    assert.ok(field.typeParams.subtitle.length <= 320);
  }
});

test('Empty selections, exclusions alone and unrelated profiles open no session', async () => {
  const stale = { fields: ['', 'ns' + 'f'.repeat(24) + '_'].flatMap(other => [
    ...topics.map(key => ({ key: other + key, value: true })),
    { key: other + 'extraTools', value: ['files_list'] },
  ]) };
  for (const input of [config({}), config({ excludedTools: ['files_list'] }), stale,
    config({ extraTools: ['files_read_text'], excludedTools: [...api.BASE_TOOLS, 'files_read_text'] })]) {
    for (const language of ['de', 'en']) assert.deepEqual(await select(input, language), []);
  }
});

test('Switching DE → EN → DE preserves 510 selections and the saved input', async () => {
  const sets = [[], topics, ...topics.map(key => [key]),
    ...topics.flatMap((key, i) => topics.slice(i + 1).map(other => [key, other]))];
  const limits = { extraTools: ['files_list', 'mail_create_draft', 'notes_delete'],
    excludedTools: ['files_list', 'nextcloud_capabilities'] };
  let count = 0;
  for (const set of sets) {
    for (const rules of [{}, limits]) {
      const flags = Object.fromEntries(topics.map(key => [key, set.includes(key)]));
      const input = config({ ...flags, ...rules });
      const saved = structuredClone(input);
      const expected = await select(input, 'de');
      assert.deepEqual(await select(input, 'en'), expected);
      assert.deepEqual(await select(input, 'de'), expected);
      assert.deepEqual(input, saved);
      assert.equal(expected.includes('deck_read_card'), set.includes('deck'));
      if (rules === limits) {
        assert.ok(!expected.includes('files_list'));
        assert.ok(!expected.includes('nextcloud_capabilities'));
        assert.equal(expected.includes('mail_create_draft'), set.includes('mailDrafts'));
      }
      count++;
    }
  }
  assert.equal(count, 510);
});

test('Invalid tool names produce the selected language without opening a session', async () => {
  let opened = 0;
  for (const language of ['de', 'en', 'de']) {
    for (const key of ['extraTools', 'excludedTools']) {
      const ctl = controller(config({ [key]: ['unknown_tool'] }), language);
      await assert.rejects(api.provideSelectedTools(ctl, async () => { opened++; }),
        language === 'en' ? /^Error: Invalid selection\./ : /^Error: Themenauswahl ungültig\./);
    }
  }
  assert.equal(opened, 0);
});

for (const language of ['de', 'en']) {
  test('Cancellation before and during startup closes only acquired sessions in ' + language, async () => {
    let opened = 0, closed = 0;
    for (const early of [true, false]) {
      const ac = new AbortController();
      const ctl = controller(config({ tables: true }), language, ac);
      if (early) ac.abort();
      const task = api.provideSelectedTools(ctl, async () => {
        opened++;
        await next();
        return { tools: [], [Symbol.dispose]() { closed++; } };
      });
      ac.abort();
      await assert.rejects(task, language === 'en' ? /session has ended/ : /Sitzung wurde beendet/);
    }
    assert.equal(opened, 1);
    assert.equal(closed, 1);
  });
}

test('Missing or broken language settings use German and simultaneous sessions stay independent', async () => {
  async function check(ctl, language) {
    const expected = language === 'en' ? /could not start/ : /konnte die Sitzung/;
    await assert.rejects(api.provideSelectedTools(ctl, async () => {
      await next();
      throw new Error('fixture detail');
    }), error => expected.test(error.message) && !error.message.includes('fixture detail'));
  }
  const input = config({ deck: true });
  for (const getGlobalPluginConfig of [undefined, () => { throw new Error(); }, () => ({ get: () => 'fr' })]) {
    await check({ ...controller(input, 'en'), getGlobalPluginConfig }, 'de');
  }
  await Promise.all(['en', 'de', 'en', 'de'].map(lang => check(controller(input, lang), lang)));
});
