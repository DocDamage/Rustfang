// Skyreaver: taken up on a small rocket, let go over somebody, and told that the thing on their back is a parachute.
// Walls and corners are no help against it. Looking up is.
import { MEAT } from '../../config/crowd.js';
import { castSegment } from '../../physics/queries.js';
import { burst, fly, nextVictim, strikeWith } from '../../supers/flyers.js';
import { floorAt, mark } from '../../supers/sky/marks.js';
import { splash } from './splash.js';
import { specOf } from './spec.js';

const SEEK = 45;

export function shootSkydiver(f, spec, from, way, send) {
  const flat = Math.hypot(way.x, way.z) || 1;
  send('skydiver', { x: from.x, y: from.y + 1.4, z: from.z }, { vx: (way.x / flat) * 6, vy: spec.lift,
    vz: (way.z / flat) * 6 }, { target: way.target, yaw: Math.atan2(way.x, way.z), size: from.y });
}

/** Lets go. From here on it is only gravity, and where that ends is there for everybody to see. */
function release(s, spec, world) {
  const y = floorAt(world, s.x, s.y - 2, s.z);
  const time = Math.sqrt((2 * Math.max(1, s.y - y)) / spec.gravity);
  Object.assign(s, { bounces: 1, releasedAt: s.age, vx: 0, vy: 0, vz: 0, life: time + 1 });
  mark(world, s.by, { x: s.x, y, z: s.z }, spec.blast, time);
  world.events.emit('chuteDud', { by: s.by, x: s.x, y: s.y, z: s.z });
}

function carry(s, spec, dt, world) {
  if (!s.target?.canBeHit()) s.target = nextVictim(s, world, SEEK);
  const t = s.target?.body;
  const over = (t?.y ?? s.size) + spec.high;
  s.vy = Math.max(-9, Math.min(spec.lift, (over - s.y) * 6));
  const [dx, dz] = t ? [t.x + t.vx * 0.4 - s.x, t.z + t.vz * 0.4 - s.z] : [Math.sin(s.yaw) * 9, Math.cos(s.yaw) * 9];
  const far = Math.hypot(dx, dz) || 1;
  const speed = Math.min(spec.speed, far * 6) * Math.min(1, s.age * 3);
  Object.assign(s, { vx: (dx / far) * speed, vz: (dz / far) * speed });
  if (speed > 2) s.yaw = Math.atan2(s.vx, s.vz);
  const [x, y, z] = [s.x + s.vx * dt, s.y + s.vy * dt, s.z + s.vz * dt];
  const blocked = castSegment(world.colliders, s.x, s.y, s.z, x, y, z) < 1;
  if (!blocked) Object.assign(s, { x, y, z });
  if (blocked || s.age > spec.carried || (far < 1.2 && over - s.y < 1.5)) release(s, spec, world);
}

export default function skydiver(s, dt, world) {
  const spec = MEAT.skyreaver;
  if (!s.bounces) {
    carry(s, spec, dt, world);
    return;
  }
  s.vy -= spec.gravity * dt;
  const stopped = fly(s, dt, world);
  if (!stopped && s.life > 0) return;
  const hit = strikeWith(s, specOf('skyreaver'), spec.blast, world);
  splash(s, hit, 0, world);
  burst(s, spec.blast, spec.wall, 'skydiver', world);
}
