// The combos everybody knows. Same presses for every fighter; each one hits in its own way.
import airCross from '../moves/airCross.js';
import airJab from '../moves/airJab.js';
import cross from '../moves/cross.js';
import fallingSlam from '../moves/fallingSlam.js';
import groundSlam from '../moves/groundSlam.js';
import guardBreak from '../moves/guardBreak.js';
import haymaker from '../moves/haymaker.js';
import hoodSmash from '../moves/hoodSmash.js';
import hook from '../moves/hook.js';
import hurl from '../moves/hurl.js';
import jab from '../moves/jab.js';
import lunge from '../moves/lunge.js';
import rushEnder from '../moves/rushEnder.js';
import smash from '../moves/smash.js';
import spike from '../moves/spike.js';
import spinKick from '../moves/spinKick.js';
import straight from '../moves/straight.js';
import sweep from '../moves/sweep.js';
import swing from '../moves/swing.js';
import swingBack from '../moves/swingBack.js';
import tearDown from '../moves/tearDown.js';
import uppercut from '../moves/uppercut.js';
import wallJab from '../moves/wallJab.js';

const SHARED = [
  jab, cross, hook, rushEnder, uppercut, guardBreak, groundSlam, straight, haymaker, lunge, sweep, airJab, airCross,
  spike, fallingSlam, spinKick, hoodSmash, wallJab, tearDown, swing, swingBack, smash, hurl,
];
const TIMES = ['startup', 'active', 'recovery', 'chain'];

/** One fighter's version of a shared move: quicker or slower, longer or shorter, and called something else. */
function refit(move, { pace = 1, reach = 1, push = 1, names = {}, moves = {} }) {
  const own = { ...move, label: names[move.id] ?? move.label, ...moves[move.id] };
  const set = moves[move.id] ?? {};
  for (const key of TIMES) if (!(key in set) && !(move.endsOnLanding && key === 'active')) own[key] = move[key] * pace;
  if (!('reach' in set)) own.reach = move.reach * reach;
  if (!('radius' in set)) own.radius = move.radius * reach;
  if (!('knock' in set)) own.knock = [move.knock[0] * push, move.knock[1]];
  return own;
}

/** Everything a fighter can throw, found by its presses or by its name. `extra` are moves nobody else has. */
export function makeBook(feel = {}, extra = []) {
  const all = [...SHARED.map((move) => refit(move, feel)), ...extra];
  const inputs = new Map(all.map((move) => [move.input, move]));
  return { all, inputs, ids: new Map(all.map((move) => [move.id, move])), strings: [...inputs.keys()] };
}
