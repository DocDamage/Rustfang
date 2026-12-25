// What a set of parts adds up to.
import { FIGHTERS } from '../config/fighters.js';
import { LOSS } from '../config/loss.js';
import { PARTS, SLOTS } from '../config/parts.js';

/** A machine the way it came. */
export const PLAIN = Object.freeze({
  armor: 0, bleed: 0, hold: 0, thorns: 0, absorbs: 0, // added
  top: 1, run: 1, accel: 1, turn: 1, grip: 1, drift: 1, knock: 1, give: 1, ram: 1, pace: 1, refill: 1, drain: 1,
  boost: 1, kick: 1, dash: 1, climb: 1, jump: 1, leap: 1, shots: 1,
  gun: 'twin',
});
const ADDED = ['armor', 'bleed', 'hold', 'thorns', 'absorbs'];

export function tuneOf(fit) {
  const tune = { ...PLAIN };
  for (const slot of SLOTS) {
    const part = PARTS[fit[slot]];
    if (!part) continue;
    for (const [key, value] of Object.entries(part.tune)) {
      if (key === 'gun') tune.gun = value;
      else if (ADDED.includes(key)) tune[key] += value;
      else tune[key] *= value;
    }
  }
  return tune;
}

/** A fighter's numbers with these parts on. `limping` is with a wheel missing. */
export function defWith(id, tune, limping = false) {
  const base = FIGHTERS[id];
  return { ...base, armor: base.armor + tune.armor,
    topSpeed: base.topSpeed * tune.top * (limping ? LOSS.slower : 1) };
}
