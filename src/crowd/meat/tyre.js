// Tombhaul: folded into a spare tyre and rolled down the road. It goes over everybody on the way, and does not stop
// until something does not move.
import { MEAT } from '../../config/crowd.js';
import { castSegment } from '../../physics/queries.js';
import { burst, floorUnder, homeIn, nextVictim, strikeWith } from '../../supers/flyers.js';
import { splash } from './splash.js';
import { specOf } from './spec.js';

const HALF = 0.95; // of its height
const SEEK = 40;

export function shootTyre(f, spec, from, way, send) {
  const flat = Math.hypot(way.x, way.z) || 1;
  send('tyre', { x: from.x, y: from.y + 1.2, z: from.z }, { vx: (way.x / flat) * spec.speed, vy: 4,
    vz: (way.z / flat) * spec.speed }, { target: way.target });
}

export default function tyre(s, dt, world) {
  const { turn, radius, blast, wall, gravity, bounces } = MEAT.tombhaul;
  if (!s.target?.canBeHit() || s.hits.includes(s.target)) s.target = nextVictim(s, world, SEEK);
  const { vy } = s;
  if (s.target) homeIn(s, s.target.body.x, s.y, s.target.body.z, turn, dt);
  s.vy = vy - gravity * dt;
  const [x, z] = [s.x + s.vx * dt, s.z + s.vz * dt];
  const stopped = castSegment(world.colliders, s.x, s.y + 0.3, s.z, x, s.y + 0.3, z) < 1;
  if (!stopped) Object.assign(s, { x, z });
  s.y += s.vy * dt;
  const floor = floorUnder(s, world) + HALF;
  if (s.y <= floor) {
    if (s.vy < -9) world.events.emit('tyreHop', { x: s.x, y: floor, z: s.z });
    Object.assign(s, { y: floor, vy: s.vy < -5 ? -s.vy * 0.45 : 0 });
  }
  s.yaw = Math.atan2(s.vx, s.vz);
  const hit = strikeWith(s, specOf('tombhaul'), radius, world);
  if (hit) {
    s.vy = 7;
    world.events.emit('tyreHop', { x: s.x, y: s.y, z: s.z });
  }
  if (!stopped && s.hits.length < bounces && s.life > 0) return;
  splash(s, hit, 0, world);
  burst(s, blast, wall, 'tyre', world);
}
