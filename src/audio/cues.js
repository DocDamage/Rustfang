// Turns names of moments into sounds: picks one of several, varies it a little, and never machine-guns the same one.
import { CUE_LIST } from '../config/cues.js';
import { createRng } from '../core/rng.js';

export function createCues(voices, clock) {
  const rng = createRng(4242);
  const last = new Map(); // when each was last played, and which recording it was

  function choose(name) {
    const [list, loud, { near = 9, vary = 0.07, gap = 0.03 } = {}] = CUE_LIST[name];
    const before = last.get(name);
    const now = clock();
    if (before && now - before.at < gap) return null;
    let pick = Math.floor(rng.next() * list.length);
    if (list.length > 1 && pick === before?.pick) pick = (pick + 1) % list.length;
    return { sound: list[pick], loud, near, rate: 1 + rng.range(-vary, vary), at: now, pick };
  }

  return {
    /** At a place in the world. `level` and `pitch` adjust loudness and speed; `delay` is in seconds. */
    at(name, x, y, z, level = 1, pitch = 1, delay = 0) {
      const c = choose(name);
      if (c && voices.at(c.sound, x, y, z, c.loud * level, c.rate * pitch, c.near, delay)) last.set(name, c);
    },
    /** At a fighter. */
    on(name, f, level = 1, pitch = 1, delay = 0) {
      const { x, y, z } = f.body;
      const c = choose(name);
      if (c && voices.at(c.sound, x, y + 1.6, z, c.loud * level, c.rate * pitch, c.near, delay)) last.set(name, c);
    },
    /** Straight to the player, without a place. */
    plain(name, level = 1, pitch = 1, delay = 0) {
      const c = choose(name);
      if (c && voices.plain(c.sound, c.loud * level, c.rate * pitch, 'effects', delay)) last.set(name, c);
    },
    menu(name, level = 1, pitch = 1) {
      const c = choose(name);
      if (c && voices.plain(c.sound, c.loud * level, c.rate * pitch, 'menu')) last.set(name, c);
    },
  };
}
