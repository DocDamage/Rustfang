// Pallbearer: boxed, nailed down and delivered. It knows the address.
import { MEAT } from '../../config/crowd.js';
import { burst, fly, homeIn, nextVictim, strikeWith } from '../../supers/flyers.js';
import { splash } from './splash.js';
import { specOf } from './spec.js';

const SEEK = 45; // metres

export function shootTomb(f, spec, from, way, send) {
  send('tomb', { x: from.x, y: from.y + 1.1, z: from.z },
    { vx: way.x * spec.speed, vy: way.y * spec.speed + 3, vz: way.z * spec.speed }, { target: way.target });
}

export default function tomb(s, dt, world) {
  const { turn, radius, blast, wall } = MEAT.pallbearer;
  if (!s.target?.canBeHit()) s.target = nextVictim(s, world, SEEK);
  const { target: t } = s;
  if (t) homeIn(s, t.body.x, t.body.y + 1.6, t.body.z, turn, dt);
  s.yaw = Math.atan2(s.vx, s.vz);
  const stopped = fly(s, dt, world);
  const hit = strikeWith(s, specOf('pallbearer'), radius, world);
  if (!stopped && !hit && s.life > 0) return;
  splash(s, hit, 0, world);
  burst(s, blast, wall, 'tomb', world);
}
