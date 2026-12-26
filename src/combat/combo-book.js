// Finds the move that follows a string of presses. L light, H heavy, D dash, J jump, a in the air, w on a wall, F after
// a flip, G after turning a blow aside, C held down first, and a dot for a pause.
import { COMBAT } from '../config/combat.js';
import blacktop from './books/blacktop.js';
import gallows from './books/gallows.js';
import greasetrap from './books/greasetrap.js';
import guttermaw from './books/guttermaw.js';
import hellblock from './books/hellblock.js';
import pallbearer from './books/pallbearer.js';
import sawtooth from './books/sawtooth.js';
import warbringer from './books/warbringer.js';
import machwraith from './books/machwraith.js';
import skyreaver from './books/skyreaver.js';
import skidrift from './books/skidrift.js';
import tombhaul from './books/tombhaul.js';

import { mapTour } from '../config/tour.js';
import { makeBook } from './books/shared.js';

function tourBook({ robot, rush }, id) {
  const keys = ['jab', 'straight', 'uppercut', 'sweep', 'fallingSlam'];
  const moves = Object.fromEntries(robot.map(([label, damage, reach], i) => {
    const key = keys[i];
    const spec = { label, technique: id + '_' + key, damage, reach };
    if (i === 3) Object.assign(spec, { input: 'DH', knock: [20, 5] });
    if (i === 4) spec.radius = reach;
    if (i === 2 && id === 'lowblow') spec.startup = 0.26;
    return [key, spec];
  }));
  return makeBook({ moves, pace: 0.68 + rush * 0.5 });
}

const BOOKS = { ...mapTour(tourBook),
  hellblock, sawtooth, pallbearer, gallows, guttermaw, greasetrap, tombhaul, skidrift, skyreaver,
  blacktop,
  machwraith,
  warbringer };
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

/** Somebody's blow has just come to nothing on this guard. For whoever has an answer to that, a string begins. */
export function stringAfterGuard(f, now) {
  if (f.attack.move || !leadsOn(f, 'G')) return;
  Object.assign(f.attack, { string: 'G', stringUntil: now + COMBAT.answer });
}
