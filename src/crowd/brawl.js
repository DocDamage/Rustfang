// Squaring up: who starts on whom, and keeping them facing each other until it is over. Which blows they trade is up
// to whoever draws them.
import { BRAWL } from '../config/brawl.js';
import { roleOf } from '../config/folk.js';
import { clamp, lerp, turnToward, yawOf } from '../core/maths.js';
import { luck } from './cast.js';

const STEP = 1.5; // metres a second

/** Goes their own way again. */
export function makeUp(p, world) {
  const [least, most] = BRAWL.rest;
  Object.assign(p, { foe: null, squared: -1, calm: world.time + lerp(least, most, luck(p.id, world.tick)) });
}

/** Looks for somebody close by to pick a fight with. */
export function quarrel(p, world) {
  if (roleOf(p.who).quiet) return;
  const { people } = world.crowd;
  if (people.reduce((n, q) => n + (q.foe ? 1 : 0), 0) >= BRAWL.most * 2) return;
  for (const q of people) {
    if (q.state !== 'walk' || q.foe || q === p || q.block !== p.block || world.time < q.calm) continue;
    if (roleOf(q.who).quiet) continue;
    if (Math.hypot(q.x - p.x, q.z - p.z) > BRAWL.near) continue;
    if (luck(p.id * 97 + q.id, Math.floor(world.time / 9)) > BRAWL.chance) continue;
    for (const [one, other] of [[p, q], [q, p]]) Object.assign(one, { foe: other, squared: -1, work: false });
    return;
  }
}

/** Returns false for anybody who is not in a fight. */
export function brawl(p, dt, world) {
  const { foe } = p;
  if (!foe) return false;
  if (foe.foe !== p || foe.state !== 'walk' || (p.squared >= 0 && world.time > p.squared + BRAWL.time)) {
    makeUp(p, world);
    return false;
  }
  const [dx, dz] = [foe.x - p.x, foe.z - p.z];
  const gap = Math.hypot(dx, dz);
  if (gap > 0.01) p.yaw = turnToward(p.yaw, yawOf(dx, dz), 8 * dt);
  const off = gap - BRAWL.gap;
  if (p.squared < 0) {
    const still = Math.max(p.speed, foe.speed) < 0.1; // or they would drift on into each other
    if (still && Math.abs(off) < 0.04) p.squared = foe.squared = world.time;
    const by = clamp(off / 2, -STEP * dt, STEP * dt);
    const [x, z] = gap > 0.01 ? [dx / gap, dz / gap] : [p.id < foe.id ? 1 : -1, 0];
    p.x += x * by;
    p.z += z * by;
  }
  return true;
}
