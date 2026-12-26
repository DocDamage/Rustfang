// Everything only one fighter does, on screen. One file each; this one starts them all.
import { signEffects } from './signs.js';
import gallows from './gallows.js';
import greasetrap from './greasetrap.js';
import guttermaw from './guttermaw.js';
import pallbearer from './pallbearer.js';
import sawtooth from './sawtooth.js';
import warbringer from './warbringer.js';
import blacktop from './blacktop.js';
import skidrift from './skidrift.js';
import tombhaul from './tombhaul.js';
import machwraith from './machwraith.js';
import skyreaver from './skyreaver.js';

const ALL = [sawtooth, pallbearer, gallows, guttermaw, greasetrap, tombhaul, skidrift,
  skyreaver,
  blacktop,
  machwraith,
  warbringer];

/** Returns what to call every frame. */
export function createRosterEffects(world, kit, out, viewOf) {
  signEffects(world, kit, out);
  const running = ALL.map((create) => create(world, kit, out, viewOf)).filter(Boolean);
  return (dt) => { for (const tick of running) tick(dt); };
}
