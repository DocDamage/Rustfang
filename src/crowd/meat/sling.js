// Sawtooth: one flick of the sidecar, and somebody goes off three walls before they stop.
import { MEAT } from '../../config/crowd.js';
import { bounce, homeIn, nextVictim, strikeWith } from '../../supers/flyers.js';
import { splash } from './splash.js';
import { specOf } from './spec.js';

const SEEK = 40; // metres

export function shootSling(f, spec, from, way, send) {
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  // From the sidecar, which is on his right.
  send('sling', { x: from.x - cos * 1.1, y: from.y, z: from.z + sin * 1.1 },
    { vx: way.x * spec.speed, vy: way.y * spec.speed + 1.5, vz: way.z * spec.speed }, { target: way.target });
}

export default function sling(s, dt, world) {
  const { gravity, turn, radius, bounces, wall } = MEAT.sawtooth;
  if (!s.target?.canBeHit()) s.target = s.bounces ? nextVictim(s, world, SEEK) : null;
  const { target: t } = s;
  if (t) homeIn(s, t.body.x, t.body.y + 1.5, t.body.z, turn, dt);
  else s.vy -= gravity * dt;
  const hit = strikeWith(s, specOf('sawtooth'), radius, world);
  const met = !hit && bounce(s, dt, world, 0.8);
  if (met) world.events.emit('meatBounce', s);
  if (hit || s.bounces > bounces || s.life <= 0) splash(s, hit, wall, world);
}
