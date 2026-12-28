// Ricochet bomb: bounces off streets and walls until it finds somebody or runs out of time.
import { bottomAt } from '../physics/land.js';
import { castSegment } from '../physics/queries.js';

/** Reflects off whichever way is blocked. Returns false when it is wedged and has to go off. */
export function bounceBomb(s, dt, world) {
  const { bounce } = s.gear;
  const set = world.colliders;
  const [x, y, z] = [s.vx * dt, s.vy * dt, s.vz * dt];
  const low = bottomAt(set, s.x, s.z, s.y) + 0.25;
  const blocked = (dx, dy, dz) => s.y + dy < low || castSegment(set, s.x, s.y, s.z, s.x + dx, s.y + dy, s.z + dz) < 1;
  if (blocked(0, y, 0)) s.vy = Math.abs(s.vy) < 3 ? 6 : -s.vy * bounce;
  if (blocked(x, 0, 0)) s.vx = -s.vx * bounce;
  if (blocked(0, 0, z)) s.vz = -s.vz * bounce;
  s.bounces += 1;
  if (s.bounces > 40) return false;
  world.events.emit('ricochet', s);
  return true;
}
