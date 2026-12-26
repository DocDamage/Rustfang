// Everything only one fighter does, on screen. One file each; this one starts them all.
import gallows from './gallows.js';
import greasetrap from './greasetrap.js';
import guttermaw from './guttermaw.js';
import pallbearer from './pallbearer.js';
import sawtooth from './sawtooth.js';
import warbringer from './warbringer.js';
import tombhaul from './tombhaul.js';

const ALL = [sawtooth, pallbearer, gallows, guttermaw, greasetrap, tombhaul, warbringer];

/** Returns what to call every frame. */
export function createRosterEffects(world, kit, out, viewOf) {
  const running = ALL.map((create) => create(world, kit, out, viewOf)).filter(Boolean);
  return (dt) => { for (const tick of running) tick(dt); };
}
