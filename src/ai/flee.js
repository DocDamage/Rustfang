// Getting out from under a falling tower, once it has been noticed.
import { CAR } from '../core/fighter.js';
import { walkTo } from './legs.js';
import { straight } from './streets.js';
import { driveTo } from './wheel.js';

const PAD = 5;
const BLOCKED = 30; // metres of detour a blocked way out is worth

const covers = (d, x, z) => x > d.x0 - PAD && x < d.x1 + PAD && z > d.z0 - PAD && z < d.z1 + PAD;

export function flee(brain, world) {
  const { x, y, z } = brain.f.body;
  const danger = world.ruin?.dangers.find((d) => covers(d, x, z));
  if (!danger) {
    brain.fleeAt = Infinity;
    return false;
  }
  if (brain.fleeAt === Infinity) brain.fleeAt = world.time + brain.level.react * 1.35;
  if (world.time < brain.fleeAt) return false;
  const { x0, x1, z0, z1 } = danger;
  let best = Infinity;
  for (const [ex, ez] of [[x0 - PAD * 2, z], [x1 + PAD * 2, z], [x, z0 - PAD * 2], [x, z1 + PAD * 2]]) {
    if (Math.abs(ex) > world.colliders.limit - 3 || Math.abs(ez) > world.colliders.limit - 3) continue;
    const cost = Math.hypot(ex - x, ez - z) + (straight(brain.streets, x, z, ex, ez) ? 0 : BLOCKED);
    if (cost >= best) continue;
    best = cost;
    Object.assign(brain.spot, { x: ex, y, z: ez });
  }
  if (brain.f.form === CAR) driveTo(brain, world, brain.spot.x, brain.spot.z);
  else walkTo(brain, world, brain.spot);
  return true;
}
