// Things that were thrown, kicked or run into: they fly, flatten whoever they meet, and burst where they land.
import { HEAVY, PROP } from '../config/props.js';
import { bottomAt } from '../physics/land.js';
import { castSegment } from '../physics/queries.js';
import { chestOf } from '../weapons/aim.js';
import { scar } from '../city/scars.js';
import { deliver, gapTo } from './hits.js';

const OWN = 0.45; // seconds before a throw can come back to whoever made it
const MOST = 5;

/** Velocity that carries something from one point to a target's chest, allowing for where the target will be. */
export function throwAt(from, target, speed) {
  const { body: b } = target;
  const gap = Math.hypot(b.x - from.x, b.z - from.z);
  const time = Math.max(0.12, gap / speed);
  const [x, z] = [b.x + b.vx * time * 0.8 - from.x, b.z + b.vz * time * 0.8 - from.z];
  return { vx: x / time, vy: (chestOf(target) - from.y) / time + (PROP.tossGravity * time) / 2, vz: z / time };
}

function sendBack(item, f, world) {
  const from = item.by;
  world.events.emit('reflect', { by: f, x: item.x, y: item.y, z: item.z });
  const { vx, vy, vz } = from ? throwAt(item, from, PROP.tossSpeed * 1.2) : { vx: -item.vx, vy: 6, vz: -item.vz };
  world.props.send(item, 'thrown', vx, vy, vz, f);
}

/** Returns true when the flight is over, or starts again the other way. */
function meet(item, world) {
  const { spec } = item;
  const speed = Math.hypot(item.vx, item.vz);
  for (const t of world.targets) {
    if ((t === item.by && item.time < OWN) || !t.canBeHit() || item.struck.includes(t)) continue;
    if (gapTo(t, item.x, item.y, item.z) > spec.bulk) continue;
    item.struck.push(t);
    const [dx, dz] = speed > 2 ? [item.vx / speed, item.vz / speed] : [0, 1];
    const by = item.by ?? t;
    const answer = deliver(world, by, t, { damage: spec.toss, heavy: true, shot: true, stop: 0.12, kind: 'thrown',
      knock: spec.size >= HEAVY ? PROP.bigKnock : PROP.tossKnock }, dx, dz);
    if (answer === 'dodged' || answer === 'missed') continue;
    if (answer === 'parried') {
      sendBack(item, t, world);
      return true;
    }
    if (spec.size < HEAVY || answer === 'blocked') {
      world.props.smash(item);
      return true;
    }
    item.vx *= PROP.through;
    item.vz *= PROP.through;
  }
  return false;
}

function crash(item, world) {
  const { x, y, z, by, spec } = item;
  const large = spec.size >= HEAVY;
  world.props.smash(item);
  scar(world, x, y, z, large ? 3.4 : 1.4, PROP.damage[large ? 1 : 0], by);
}

export function tickThrown(item, dt, world) {
  item.vy -= PROP.tossGravity * dt;
  const lift = item.spec.size >= HEAVY ? 1.2 : 0.5; // measured from its middle, not its foot
  const [x, y, z] = [item.x + item.vx * dt, item.y + item.vy * dt, item.z + item.vz * dt];
  const t = castSegment(world.colliders, item.x, item.y + lift, item.z, x, y + lift, z);
  const low = bottomAt(world.colliders, x, z, y) + 0.1;
  const down = y < low && item.vy < 0;
  if (t < 1 || down || item.time > MOST) {
    const part = Math.min(1, t) * 0.9;
    Object.assign(item, { x: item.x + (x - item.x) * part, y: Math.max(low + 0.1, item.y + (y - item.y) * part),
      z: item.z + (z - item.z) * part });
    crash(item, world);
    return;
  }
  Object.assign(item, { x, y, z });
  meet(item, world);
}
