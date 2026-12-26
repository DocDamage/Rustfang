// Run with node tools/test-profiles.mjs. No browser data is touched.
import assert from 'node:assert/strict';
import { createArchive, decodeBackup, MAX_SAVE } from '../src/core/archive.js';

const rows = new Map();
let writes = Infinity;
const store = {
  getItem: (key) => rows.get(key) ?? null,
  setItem(key, value) {
    if (--writes < 0) throw new Error('Quota exceeded');
    rows.set(key, value);
  },
  removeItem: (key) => rows.delete(key),
};

const before = {
  scrapbook: { records: { hellblock: { wins: 7, prize: 'cab' } }, career: { best: { combo: 6 } } },
  garage: { owned: [], fighters: { hellblock: { at: 1, saves: [null, { sign: 'crest' }] } } },
  round: { mode: 'fight', level: 2, bots: 3 },
  tickets: { hellblock: { id: 'hellblock', match: 5, phase: 3 } },
  controls: { pad: {}, reducedMotion: true, hud: { contact: 0 } },
};
const key = (part) => 'rustfang.' + part + '.v1';
for (const [name, value] of Object.entries(before)) store.setItem(key(name), JSON.stringify(value));
const original = createArchive(store);
assert.equal(original.active().name, 'Player 1');
assert.throws(() => original.rename('   '));
original.rename('  Crash   Crew ');
const exportFile = original.snapshot();
const parsed = decodeBackup(exportFile);
assert.equal(parsed.name, 'Crash Crew');
assert.deepEqual(parsed.data, before);
original.backup();
original.create('Newcomer');
const next = createArchive(store);
assert.equal(next.list().length, 2);
assert.equal(next.key(key('arenas')), key('arenas'));
assert.equal(next.key(key('admission')), key('admission'));
for (const name of Object.keys(before)) {
  assert.equal(original.key(key(name)), key(name));
  assert.equal(store.getItem(next.key(key(name))), null);
}
assert.throws(() => original.rename('Stale tab'), /another tab/);
assert.throws(() => next.rename('CRASH CREW'), /different/);
assert.throws(() => next.remove(original.id));
assert.throws(() => next.remove(next.id));
assert.throws(() => next.restore());
store.setItem(next.key(key('round')), JSON.stringify({ mode: 'practice' }));
const stable = new Map(rows);
const change = (data) => JSON.stringify({ ...JSON.parse(exportFile), data: { ...before, ...data } });
for (const bad of ['broken', '{}', ' '.repeat(MAX_SAVE + 1), '€'.repeat(MAX_SAVE / 2),
  exportFile.replace('"version":1', '"version":2'), exportFile.replace('"wins"', '"__proto__"'),
  change({ controls: 'yes' }), change({ round: { mode: 9 } }), change({ garage: { owned: [], fighters: [] } }),
  change({ tickets: { hellblock: { id: 'hellblock', match: -1, phase: 8 } } }),
  change({ scrapbook: { records: { hellblock: { wins: -1 } } } }), change({ more: {} })]) {
  assert.throws(() => next.load(bad), /Invalid/);
  assert.deepEqual(rows, stable);
}
for (writes of [0, 2, 5]) {
  assert.throws(() => next.load(exportFile), /storage/);
  assert.deepEqual(rows, stable);
}
writes = Infinity;
next.load(exportFile);
const imported = createArchive(store);
assert.equal(imported.active().name, 'Crash Crew (2)');
assert.deepEqual(decodeBackup(imported.snapshot()).data, before);
assert.equal(imported.active().backup, undefined);
imported.switchTo(original.id);
store.setItem(key('round'), JSON.stringify({ mode: 'practice' }));
original.restore();
const restored = createArchive(store);
assert.equal(restored.active().name, 'Crash Crew (3)');
assert.deepEqual(decodeBackup(restored.snapshot()).data, before);
assert.equal(JSON.parse(store.getItem(key('round'))).mode, 'practice');
restored.remove(next.id);
assert.equal(store.getItem(next.key(key('round'))), null);
assert.throws(() => restored.switchTo(next.id));
assert.equal(restored.list().length, 3);

Object.defineProperty(globalThis, 'localStorage', { value: store });
const { recall, remember } = await import('../src/core/storage.js');
assert.deepEqual(recall(key('round')), before.round);
assert.equal(remember(key('round'), { mode: 'fight', bots: 1 }), 'browser');
assert.equal(JSON.parse(store.getItem(restored.key(key('round')))).bots, 1);
assert.equal(JSON.parse(store.getItem(key('round'))).mode, 'practice');
console.log('Profiles passed. Migration, separation, backup, rollback, import, restore and removal verified.');
