// Keep the original driver's unprefixed keys readable by earlier builds. Arenas and admission belong to the device.
const INDEX = 'rustfang.drivers.v1';
const FIRST = 'original';
const SECTIONS = ['scrapbook', 'garage', 'tickets', 'round', 'controls'];
const keyOf = (part) => 'rustfang.' + part + '.v1';
const keys = new Set(SECTIONS.map(keyOf));
const scoped = (id, key) => id === FIRST || !keys.has(key) ? key : 'rustfang.driver.' + id + '.' + key;
const object = (v) => v && typeof v === 'object' && !Array.isArray(v);
const fail = (text) => { throw new Error(text); };
const invalid = () => fail('Invalid Rustfang backup. Your profiles are unchanged.');
export const MAX_SAVE = 1024 * 1024;

function driverName(value) {
  if (typeof value !== 'string') invalid();
  const name = value.trim().replace(/\s+/g, ' ');
  if (!name || name.length > 20 || /[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(name)) {
    fail('Use a profile name of 1 to 20 characters.');
  }
  return name;
}

function inspect(value, depth = 0) {
  if (depth > 12 || (typeof value === 'number' && !Number.isFinite(value))) invalid();
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (Object.hasOwn(Object.prototype, key) || key === 'prototype') invalid();
    inspect(child, depth + 1);
  }
}

export function decodeBackup(text) {
  if (typeof text !== 'string' || text.length > MAX_SAVE || new TextEncoder().encode(text).length > MAX_SAVE) {
    invalid();
  }
  let file;
  try { file = JSON.parse(text); } catch { invalid(); }
  if (file?.format !== 'rustfang-profile' || file.version !== 1 || !object(file.data)) invalid();
  inspect(file);
  const { data } = file;
  if (Object.keys(data).length !== SECTIONS.length) invalid();
  for (const part of SECTIONS) if (data[part] !== null && !object(data[part])) invalid();
  if (data.scrapbook && !object(data.scrapbook.records)) invalid();
  if (data.garage && (!object(data.garage.fighters) || !Array.isArray(data.garage.owned))) invalid();
  for (const row of Object.values(data.scrapbook?.records ?? {})) {
    if (!object(row) || (row.trials != null && !Array.isArray(row.trials))) invalid();
    for (const key of ['wins', 'kills', 'played']) {
      if (row[key] != null && !(Number.isSafeInteger(row[key]) && row[key] >= 0)) invalid();
    }
  }
  for (const row of Object.values(data.garage?.fighters ?? {})) {
    if (!object(row) || !Array.isArray(row.saves) || !row.saves.every((s) => s === null || object(s))) invalid();
  }
  if (data.round && !['fight', 'practice'].includes(data.round.mode)) invalid();
  if (data.controls && !object(data.controls.pad)) invalid();
  for (const run of Object.values(data.tickets ?? {})) {
    if (!object(run) || typeof run.id !== 'string' || !Number.isInteger(run.match)
      || run.match < 0 || run.match > 5 || !Number.isInteger(run.phase)
      || run.phase < 0 || run.phase > (run.boss ? 2 : 3)) invalid();
  }
  return { name: driverName(file.name), data };
}

function directory(store) {
  const text = store.getItem(INDEX);
  if (!text) return { active: FIRST, next: 1, slots: [{ id: FIRST, name: 'Player 1' }] };
  const d = JSON.parse(text);
  if (!Array.isArray(d?.slots) || !Number.isSafeInteger(d.next) || d.next < 1
    || !d.slots.every((slot) => (slot?.id === FIRST || /^p\d+$/.test(slot?.id)) && typeof slot.name === 'string')
    || !d.slots.some((s) => s.id === d.active)) fail('Profile list unavailable.');
  return d;
}

function unique(d, name) {
  let result = name;
  for (let n = 2; d.slots.some((s) => s.name.toLowerCase() === result.toLowerCase()); n++) {
    const suffix = ' (' + n + ')';
    result = name.slice(0, 20 - suffix.length).trimEnd() + suffix;
  }
  return result;
}

// Pin writes to the driver who started this tab. A switch in another tab must never redirect a live fight.
export function createArchive(store) {
  const id = directory(store).active;
  const key = (name) => scoped(id, name);
  function read() {
    const d = directory(store);
    if (d.active !== id) fail('Active profile changed in another tab. Reload before managing profiles.');
    return d;
  }
  function save(d) {
    try { store.setItem(INDEX, JSON.stringify(d)); }
    catch { fail('Browser storage is full or blocked. Your profiles are unchanged.'); }
  }
  function current(d) { return d.slots.find((s) => s.id === id); }
  function snapshot() {
    const data = {};
    for (const part of SECTIONS) data[part] = JSON.parse(store.getItem(key(keyOf(part))) ?? 'null');
    const text = JSON.stringify({ format: 'rustfang-profile', version: 1,
      name: current(read()).name, saved: new Date().toISOString(), data });
    decodeBackup(text);
    return text;
  }
  function add(name, data = {}) {
    const d = read();
    const slot = { id: 'p' + d.next++, name: unique(d, driverName(name)) };
    d.slots.push(slot);
    d.active = slot.id;
    // Write into a fresh namespace. Publish it only after every section is safely in place.
    const written = [];
    try {
      for (const part of SECTIONS) {
        if (data[part] == null) continue;
        const dest = scoped(slot.id, keyOf(part));
        store.setItem(dest, JSON.stringify(data[part]));
        written.push(dest);
      }
      save(d);
    } catch {
      for (const dest of written) store.removeItem(dest);
      fail('Not enough browser storage to create a profile.');
    }
  }
  function load(text) {
    const { name, data } = decodeBackup(text);
    add(name, data);
  }
  return {
    id, key, snapshot, load, list: () => read().slots,
    active: () => current(read()),
    create: (name) => add(name),
    rename(name) {
      const d = read();
      const slot = current(d);
      slot.name = driverName(name);
      if (d.slots.some((s) => s !== slot && s.name.toLowerCase() === slot.name.toLowerCase())) {
        fail('Choose a different profile name.');
      }
      save(d);
    },
    switchTo(target) {
      const d = read();
      if (!d.slots.some((s) => s.id === target)) fail('Profile unavailable.');
      d.active = target;
      save(d);
    },
    backup() {
      const d = read();
      current(d).backup = JSON.parse(snapshot());
      save(d);
    },
    restore() {
      const backup = current(read()).backup;
      if (!backup) fail('Make a backup first.');
      load(JSON.stringify(backup));
    },
    remove(target) {
      const d = read();
      if (target === FIRST || target === id || !d.slots.some((s) => s.id === target)) {
        fail('Only inactive, added profiles can be removed.');
      }
      d.slots = d.slots.filter((s) => s.id !== target);
      save(d);
      for (const part of SECTIONS) store.removeItem(scoped(target, keyOf(part)));
    },
  };
}
