// Finds the move that follows a string of presses. L light, H heavy, D dash, J jump, a in the air, w on a wall, F
// after
// a flip, C held down first, and a dot for a pause.
import { COMBAT } from '../config/combat.js';
import gallows from './books/gallows.js';
import greasetrap from './books/greasetrap.js';
import guttermaw from './books/guttermaw.js';
import hellblock from './books/hellblock.js';
import pallbearer from './books/pallbearer.js';
import sawtooth from './books/sawtooth.js';
import skyreaver from './books/skyreaver.js';
import skidrift from './books/skidrift.js';
import tombhaul from './books/tombhaul.js';

const BOOKS = { hellblock, sawtooth, pallbearer, gallows, guttermaw, greasetrap, tombhaul, skidrift, skyreaver };
const STARTS = { ground: '', air: 'a', wall: 'w' };

export const bookOf = (f) => BOOKS[f.def.id];
export const moveById = (f, id) => bookOf(f).ids.get(id);

const leadsOn = (f, string) => bookOf(f).strings.some((input) => input.startsWith(string) && input !== string);

/** Where a string has got to. A jump takes one that began on the ground into the air. */
const placeOf = (string) => (string.startsWith('a') || string.endsWith('J') ? 'air'
  : string.startsWith('w') ? 'wall' : 'ground');

/** Continues the fighter's string, or starts a new one when nothing follows it. `waited` is how long it hung fire. */
export function nextMove(f, key, place, waited) {
  const { inputs } = bookOf(f);
  const { string } = f.attack;
  if (string && placeOf(string) === place) {
    if (waited > COMBAT.pause && inputs.has(`${string}.${key}`)) return inputs.get(`${string}.${key}`);
    if (inputs.has(string + key)) return inputs.get(string + key);
    // A dash in the middle of something longer also counts as a plain dash.
    if (string.endsWith('D') && inputs.has(`D${key}`)) return inputs.get(`D${key}`);
  }
  return inputs.get(STARTS[place] + key);
}

/** What the string becomes after a dash. */
export const stringAfterDash = (f, string) => (string && leadsOn(f, `${string}D`) ? `${string}D` : 'D');

/** What is left of it after a jump: usually nothing. */
export const stringAfterJump = (f, string) => (string && leadsOn(f, `${string}J`) ? `${string}J` : '');
