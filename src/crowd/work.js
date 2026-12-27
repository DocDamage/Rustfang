// Everybody has somewhere to be, and something to do on the way: they stop, get on with their job, and move along.
import { roleOf } from '../config/folk.js';
import { middleOf } from '../city/grid.js';
import { lerp, turnToward, yawOf } from '../core/maths.js';
import { luck } from './cast.js';
import { sideOf } from './sides.js';

const CORNER = 7; // metres from it at which somebody who works on corners stops
const OUT = [Math.PI, Math.PI / 2, 0, -Math.PI / 2]; // the way to the road, from each side of the block

/** When they next stop working, or start. Some have only just begun. */
export function plan(p, world, fresh = false) {
  const { stay, go } = roleOf(p.who);
  const k = luck(p.id, Math.round(world.time * 10));
  p.next = world.time + (fresh ? Math.max(0, k - 0.45) * 2 * go : lerp(0.75, 1.3, k) * (p.work ? stay : go));
}

function faceOf(p, at, m) {
  const out = OUT[sideOf(p, m)];
  if (at === 'wall') return out + Math.PI;
  if (at === 'along') return out - (p.way * Math.PI) / 2;
  return at === 'corner' ? yawOf(p.x - m.x, p.z - m.z) : out;
}

/** Returns true while they are at it. `goal` is the corner they are walking to. */
export function atWork(p, dt, world, goal) {
  if (world.time >= p.next) {
    const { at } = roleOf(p.who);
    if (p.work) p.work = false;
    else if (at !== 'corner' || Math.hypot(goal.x - p.x, goal.z - p.z) < CORNER) {
      Object.assign(p, { work: true, since: world.time, face: faceOf(p, at, middleOf(p.block)) });
    } else return false;
    plan(p, world);
  }
  if (!p.work) return false;
  p.yaw = turnToward(p.yaw, p.face, 5 * dt);
  return true;
}
