// Every change the arena editor can make, with undo. No screen or input here.
import { ARENA } from '../config/arena.js';
import { tidyLayout } from './layouts.js';
import { PIECES, tidyPiece } from './pieces.js';

const DEEP = 80; // steps of undo
const SAME = 0.9; // seconds in which repeats of one small change count as a single step

/** What `picked` holds when the start flag is chosen instead of a piece. */
export const START = -2;

export function createEdit(first) {
  let layout = tidyLayout(first);
  let past = [];
  let future = [];
  let last = { key: '', at: -10 };
  const edit = {
    get layout() { return layout; },
    picked: -1,
    /** While a piece is in hand, every change belongs to picking it up, so nothing new is remembered. */
    holding: false,
    /** Goes up with every change, so the picture knows when to redraw. */
    version: 0,
    get piece() { return layout.pieces[edit.picked] ?? null; },
    /** The picked piece, or the start flag as { x, y, z, r }. */
    get thing() {
      const [x, z, r] = layout.spawn;
      return edit.picked === START ? { x, y: 0, z, r } : edit.piece;
    },
    get canUndo() { return past.length > 0; },
    get canRedo() { return future.length > 0; },
    get full() { return layout.pieces.length >= ARENA.pieces; },
  };
  const changed = () => { edit.version += 1; };

  /** Remembers how things are now. Repeats of the same `key` in quick succession share one step. */
  edit.mark = (key = '', now = 0) => {
    if (edit.holding) return;
    const repeat = key && key === last.key && now - last.at < SAME;
    last = { key, at: now };
    if (repeat) return;
    past.push(JSON.stringify(layout));
    if (past.length > DEEP) past.shift();
    future = [];
  };
  /** Forgets the last mark, for a gesture that was called off. */
  edit.cancel = () => {
    if (!past.length) return;
    layout = JSON.parse(past.pop());
    edit.picked = -1;
    changed();
  };

  function swap(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(layout));
    layout = JSON.parse(from.pop());
    if (edit.picked >= layout.pieces.length) edit.picked = -1;
    last.key = '';
    changed();
  }
  edit.undo = () => swap(past, future);
  edit.redo = () => swap(future, past);

  edit.load = (next) => {
    layout = tidyLayout(next);
    past = [];
    future = [];
    edit.picked = -1;
    changed();
  };
  edit.rename = (name) => { layout.name = name; };

  edit.add = (k, x, y, z, r) => {
    if (edit.full) return false;
    const sizes = Object.fromEntries(Object.entries(PIECES[k].sizes).map(([size, [, , usual]]) => [size, usual]));
    layout.pieces.push(tidyPiece({ k, x, y, z, r, ...sizes }, ARENA.reach));
    edit.picked = layout.pieces.length - 1;
    changed();
    return true;
  };

  /** Applies `patch` to the picked piece without a new undo step; call `mark` first. */
  edit.set = (patch) => {
    const { piece } = edit;
    if (edit.picked === START) {
      const { x, z, r } = { ...edit.thing, ...patch };
      layout.spawn = tidyLayout({ spawn: [x, z, r % 360] }).spawn;
      changed();
    }
    if (!piece) return;
    const next = tidyPiece({ ...piece, ...patch }, ARENA.reach);
    if (JSON.stringify(next) === JSON.stringify(piece)) return;
    layout.pieces[edit.picked] = next;
    changed();
  };
  edit.nudge = (key, by, now) => {
    const { thing } = edit;
    if (!thing || !Number.isFinite(thing[key])) return;
    edit.mark(`${edit.picked}${key}`, now);
    edit.set({ [key]: thing[key] + by });
  };
  edit.copy = () => {
    const { piece } = edit;
    if (!piece || edit.full) return false;
    edit.mark();
    layout.pieces.push({ ...piece });
    edit.picked = layout.pieces.length - 1;
    edit.set({ x: piece.x + 6, z: piece.z + 6 });
    changed();
    return true;
  };
  edit.remove = () => {
    if (!edit.piece) return;
    edit.mark();
    layout.pieces.splice(edit.picked, 1);
    edit.picked = -1;
    changed();
  };
  return edit;
}
