// Putting a mark on the ground, and hitting whoever is still standing on it.
import { footingAt } from '../../physics/queries.js';
import { sendFlyer } from '../flyers.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** The floor under a point, no higher than a little above `y`. */
export const floorAt = (world, x, y, z) => footingAt(world.colliders, x, z, y + 1.5, 0.5, 0.3, 0, ground).y;

/**
 * Marks a circle for `time` seconds. `falls(mark, world)` is called when they are over; leave it out if nothing comes
 * by itself. `look` says what is drawn with it: 0 nothing, 1 a beam, 2 a missile, 3 a lane `long` metres long.
 */
export function mark(world, f, { x, y, z }, radius, time, { look = 0, falls = null, hits = [], long = 0,
  yaw = world.time * 2 } = {}) {
  const spot = { x, y: floorAt(world, x, y, z) + 0.08, z };
  const s = sendFlyer(world, f, 'skyMark', { ...spot, life: time, size: radius, look, hits, yaw,
    target: { falls, time, long } });
  world.events.emit('skyMark', { by: f, ...spot, radius, time });
  return s;
}

/** Whoever is within `radius` of a point on the ground, and not far over it. */
export const standing = (world, f, x, y, z, radius, tall) => world.targets.filter((t) => t !== f && t.canBeHit()
  && Math.hypot(t.body.x - x, t.body.z - z) - t.body.radius < radius && t.body.y - y < tall && t.body.y - y > -3);

/** The nearest of his enemies, whichever way he is facing. */
export function nearest(world, f, range) {
  let best = null;
  let most = range;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit()) continue;
    const gap = Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z);
    if (gap < most) [best, most] = [t, gap];
  }
  return best;
}

/** Which way somebody lies from a point, and the way he faces when they are on top of it. */
export function wayTo(f, t, x, z) {
  const [dx, dz] = [t.body.x - x, t.body.z - z];
  const far = Math.hypot(dx, dz);
  return far < 0.4 ? [Math.sin(f.yaw), Math.cos(f.yaw)] : [dx / far, dz / far];
}

/** Holds a body at a height over the floor, against whatever gravity is added afterwards. */
export function hang(b, floor, high, rate, dt, gravity) {
  b.grounded = false;
  b.vy = Math.max(-rate, Math.min(rate, (floor + high - b.y) * 5)) + gravity * dt;
}
