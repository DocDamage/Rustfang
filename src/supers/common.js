import {volumeContact} from '../combat/armor-contact.js';
// Small things most supers and ultimates need.
import { deliver, gapTo } from '../combat/hits.js';
import { scar } from '../city/scars.js';
import { turnToward, yawOf } from '../core/maths.js';
import { castSegment, footingAt } from '../physics/queries.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };

export const landed = (answer) => answer === 'hit' || answer === 'broken';

/** A bang that marks the buildings. `id` picks how it looks and sounds. */
export function boom(world, f, x, y, z, size, wall, id) {
  scar(world, x, y, z, size * 0.6, wall, f);
  world.events.emit('blast', { x, y, z, size, id, by: f });
}

/** Lands one blow of a super on everyone within `radius`, thrown away from the middle. Returns how many it hurt. */
export function hitAround(world, f, spec, x, y, z, radius, done = null) {
  let count = 0;
  for (const t of world.targets) {
    if (t === f || done?.includes(t) || !t.canBeHit() || gapTo(t, x, y, z) > radius) continue;
    const contact=volumeContact(world,t,x,y,z,radius);
    if(contact===null)continue;
    done?.push(t);
    const [dx, dz] = [t.body.x - x, t.body.z - z];
    const gap = Math.hypot(dx, dz);
    const near = gap < 0.4;
    if (landed(deliver(world, f, t, spec, near ? Math.sin(f.yaw) : dx / gap, near ?
      Math.cos(f.yaw) : dz / gap,1,contact))) {
      count += 1;
    }
  }
  return count;
}

/** Turns toward somebody. Returns how far away they are. */
export function faceTarget(f, t, rate, dt) {
  if (!t || !t.canBeHit()) return 99;
  const [dx, dz] = [t.body.x - f.body.x, t.body.z - f.body.z];
  f.yaw = turnToward(f.yaw, yawOf(dx || 0.01, dz), rate * dt);
  return Math.hypot(dx, dz);
}

/** Stands still, or keeps falling. */
export function hold(f, dt, gravity = 30) {
  const { body: b } = f;
  b.vx *= 0.8;
  b.vz *= 0.8;
  if (!b.grounded) b.vy -= gravity * dt;
}

/** Puts a body somewhere at once, stopping short of any wall between here and there. */
export function warp(f, fromX, fromY, fromZ, x, z, world) {
  const { body: b } = f;
  const long = Math.hypot(x - fromX, z - fromZ) || 1;
  const reach = (long + b.radius) / long;
  const [toX, toZ] = [fromX + (x - fromX) * reach, fromZ + (z - fromZ) * reach];
  const t = castSegment(world.colliders, fromX, fromY + 1.4, fromZ, toX, fromY + 1.4, toZ);
  const k = Math.max(0, t * reach - b.radius / long);
  b.x = fromX + (x - fromX) * Math.min(1, k);
  b.z = fromZ + (z - fromZ) * Math.min(1, k);
  const floor = footingAt(world.colliders, b.x, b.z, fromY + 0.5, 0.5, 0.4, 0, ground).y;
  b.y = Math.max(floor, fromY - 0.2);
  b.grounded = b.y - floor < 0.05;
}

export const nameIt = (f, name) => Object.assign(f.combo, { name, log: 'SUPER' });
