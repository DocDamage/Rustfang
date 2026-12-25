// Gallows: everybody he has hooked goes round his head on the chain, and then goes.
import { MEAT } from '../../config/crowd.js';
import { deliver } from '../../combat/hits.js';
import { wrapAngle } from '../../core/maths.js';
import { castSegment } from '../../physics/queries.js';
import { specOf, spreadOut } from './spec.js';

const HIGH = 1.7;
const { out: OUT, rate: RATE, time: TIME, again: AGAIN, radius: RADIUS, speed, spread } = MEAT.gallows;
const TURN = Math.PI * 2;

/** Where number `i` of `count` is on the circle, written into `at`. */
export function onChain(f, i, count, at) {
  const { meat, body: b } = f;
  const a = meat.angle + (i / count) * TURN;
  const out = OUT * Math.min(1, (TIME - meat.whirl) * 4 + 0.3);
  at.x = b.x + Math.sin(a) * out;
  at.y = b.y + HIGH;
  at.z = b.z + Math.cos(a) * out;
  at.yaw = a + Math.PI / 2;
  return at;
}

export function startWhirl(f, world) {
  Object.assign(f.meat, { whirl: TIME, angle: f.yaw, hits: [] });
  world.events.emit('whirlStart', f);
}

/** Has one of them just come past this far round? */
function swept(f, angle, count) {
  const gap = TURN / count;
  const off = wrapAngle(angle - f.meat.angle);
  return Math.abs(off - Math.round(off / gap) * gap) < 0.45;
}

export function tickWhirl(f, dt, world) {
  const { meat, body: b } = f;
  meat.whirl -= dt;
  meat.angle += RATE * dt;
  const count = meat.cargo.length;
  if (!count) return;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || Math.abs(t.body.y - b.y) > 3) continue;
    const [dx, dz] = [t.body.x - b.x, t.body.z - b.z];
    const gap = Math.hypot(dx, dz) || 1;
    if (gap > OUT + RADIUS + t.body.radius || !swept(f, Math.atan2(dx, dz), count)) continue;
    const last = meat.hits.find((one) => one.t === t);
    if (last && world.time - last.at < AGAIN) continue;
    if (castSegment(world.colliders, b.x, b.y + HIGH, b.z, t.body.x, t.body.y + 1.5, t.body.z) < 0.95) continue;
    if (last) last.at = world.time;
    else meat.hits.push({ t, at: world.time });
    deliver(world, f, t, specOf('gallows'), dx / gap, dz / gap);
    world.events.emit('splat', { x: t.body.x, y: t.body.y + 1.6, z: t.body.z, nx: 0, nz: 0, by: f, hard: 14,
      target: t });
  }
}

/** Lets them all go where he is pointing. */
export function endWhirl(f, way, fire, world) {
  f.meat.whirl = 0;
  f.meat.at = world.time;
  const { x, y, z } = f.body;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const count = f.meat.cargo.length;
  for (let i = 0; i < count; i++) {
    const side = i - (count - 1) / 2;
    fire(f, 'body', { x: x + cos * side, y: y + HIGH, z: z - sin * side }, spreadOut(way, speed, spread, world.rng),
      { target: way.target }, world);
  }
}
