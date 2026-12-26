// Built-in and saved arenas, the one being edited, and arenas as text for sharing.
import { CIRCUITS, VERTICAL_FOUNDRY } from '../modes/circuits.js';
import { ARENA } from '../config/arena.js';
import { recall, remember } from '../core/storage.js';
import { tidyPiece } from './pieces.js';
import { EMPTY_YARD, PLAZA } from './plaza.js';

const KEY = 'rustfang.arenas.v1';
const BUILT_IN = [PLAZA, EMPTY_YARD, ...CIRCUITS.map(c => c.layout), VERTICAL_FOUNDRY];
const LONGEST = 24;

const number = (v, limit) => (Number.isFinite(v) ? Math.max(-limit, Math.min(limit, v)) : 0);

/** A safe copy of a layout from anywhere: saved data, pasted text or the game itself. */
export function tidyLayout(raw) {
  const pieces = (Array.isArray(raw?.pieces) ? raw.pieces : []).slice(0, ARENA.pieces);
  const spawn = Array.isArray(raw?.spawn) ? raw.spawn : [];
  const reach = ARENA.reach - 4;
  return {
    name: String(raw?.name ?? '').replace(/[^\p{L}\p{N} .,!?'&-]/gu, '').trim().slice(0, LONGEST) || 'My arena',
    spawn: [number(spawn[0], reach), number(spawn[1], reach), number(spawn[2], 360)],
    pieces: pieces.map((piece) => tidyPiece(piece, ARENA.reach)).filter(Boolean),
  };
}

function readSaved() {
  const saved = recall(KEY);
  const list = Array.isArray(saved?.list) ? saved.list.map(tidyLayout) : [];
  return { list, draft: saved?.draft ? tidyLayout(saved.draft) : null };
}

export function createLayouts() {
  const { list, draft } = readSaved();
  const store = {
    draft: draft ?? tidyLayout(PLAZA),
    /** Where saved arenas are kept: 'browser', 'address' or only this 'page'. */
    keptIn: 'browser',
    names: () => [...BUILT_IN, ...list].map((layout) => layout.name),
    isOwn: (name) => list.some((layout) => layout.name === name),
    get: (name) => tidyLayout([...BUILT_IN, ...list].find((layout) => layout.name === name) ?? PLAZA),
    /** Remembers unsaved work between visits. */
    keepDraft(layout) {
      store.draft = layout;
      write();
    },
    /** Saves under the layout's own name. Built-in names get a number, so the originals always stay. */
    save(layout) {
      let { name } = layout;
      for (let n = 2; BUILT_IN.some((own) => own.name === name); n++) name = `${layout.name} ${n}`;
      const copy = tidyLayout({ ...layout, name });
      const at = list.findIndex((own) => own.name === copy.name);
      if (at < 0) list.push(copy);
      else list[at] = copy;
      write();
      return copy.name;
    },
    remove(name) {
      const at = list.findIndex((layout) => layout.name === name);
      if (at >= 0) list.splice(at, 1);
      write();
    },
  };

  function write() {
    store.keptIn = remember(KEY, { list, draft: store.draft });
  }
  return store;
}

export const toText = (layout) => JSON.stringify(layout);

/** Reads shared text. Returns null when it is not an arena. */
export function fromText(text) {
  try {
    const raw = JSON.parse(text);
    return Array.isArray(raw?.pieces) ? tidyLayout(raw) : null;
  } catch {
    return null;
  }
}
