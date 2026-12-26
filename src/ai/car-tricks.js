// What a bot does with the attack button of its car: the move that fits where the other one happens to be.
import { SHORE } from '../config/bots.js';
import { CAR_MOVES } from '../config/car-moves.js';
import { mayMove } from '../car-moves/car-moves.js';
import { wrapAngle, yawOf } from '../core/maths.js';
import { tap } from './hands.js';
import { wetAhead } from './shore.js';

const STICK = { neutral: [0, 0], ahead: [0, 1], back: [0, -1], side: [1, 0], air: [0, 0] };
const TALL = 5; // metres above or below that none of them reach

const HURT = 0.55; // share of armor below which getting away starts to look like a plan

/** Moves that say what they are for in their `chance`: whoever is behind, or not being shot at any longer. */
function takesChance(chance, wide, f) {
  if (chance === 'behind') return wide > 2.75 ? 5 : 0;
  return f.armor < f.def.armor * HURT ? 1.6 : 0.25;
}

/** How well a move suits somebody `gap` metres off and `off` radians round to the left, from 0 up. */
function suits(way, { bot: [least, most], chance }, gap, off, f) {
  if (gap < least || gap > most) return 0;
  const wide = Math.abs(off);
  if (chance) return takesChance(chance, wide, f);
  if (way === 'back') return 3; // all round
  if (way === 'side') return Math.abs(wide - Math.PI / 2) < 0.5 ? 4 : 0;
  if (way === 'ahead') return wide < 0.22 ? 2 : 0;
  return wide < (way === 'air' ? 0.6 : 0.16) ? 1 : 0;
}

/** Returns true when it pressed the button. */
export function carTrick(brain, gap, world) {
  const { f, hands, target: t } = brain;
  const set = CAR_MOVES[f.def.id];
  if (!set || !mayMove(f, world.time) || Math.abs(t.body.y - f.body.y) > TALL) return false;
  // Prefer a pass at speed to winding up for another attack immediately after a flip.
  if (f.def.passAttack && (world.time - brain.footSince < 1 || gap < 5)) return false;
  if (t.state === 'down' || t.gasp.on || world.time < t.hurt.safe) return false;
  const off = wrapAngle(yawOf(t.body.x - f.body.x, t.body.z - f.body.z) - f.yaw);
  let best = '';
  let most = 0;
  for (const way of f.body.grounded ? ['neutral', 'ahead', 'back', 'side'] : ['air']) {
    if (set[way].id === 'orbital_strike' && Math.hypot(t.body.vx, t.body.vz) > 7) continue;
    if (set[way].id === 'dead_stop' && Math.cos(t.yaw - f.yaw) > -0.55) continue;
    if (way === 'back' && f.def.id === 'warbringer' && Math.abs(off) < 2.1) continue;
    if (set[way].behind && Math.abs(off) < 2.64) continue;
    const score = suits(way, set[way], gap, off, f) * world.rng.range(0.6, 1.4);
    if (score > most) [best, most] = [way, score];
  }
  if (!best || world.rng.next() > brain.level.wits) return false;
  const heading = best === 'side' ? f.yaw + Math.sign(off) * (Math.PI / 2) : f.yaw;
  if (best !== 'back' && best !== 'neutral' && wetAhead(world, f.body, heading, SHORE.runUp * 0.5)) return false;
  const [x, y] = STICK[best];
  Object.assign(hands.cmd, { moveX: x * -Math.sign(off), moveY: y });
  tap(hands, 'light');
  return true;
}
