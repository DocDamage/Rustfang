// A thrown chassis carries one secondary impact. Credit stays with the thrower.
import { allied } from '../core/teams.js';
import { deliver, gapTo } from './hits.js';

export function bodyImpact(f, world) {
  const { by, until } = f.projectile;
  const b = f.body, speed = Math.hypot(b.vx, b.vz);
  if (f.state !== 'air' || world.time > until || speed < 11) {
    f.projectile = null;
    return;
  }
  for (const t of world.targets) {
    if (t === f || t === by || !t.canBeHit() || allied(world, by, t)) continue;
    if ((t.body.x - b.x) * b.vx + (t.body.z - b.z) * b.vz < 0) continue;
    if (gapTo(t, b.x, b.y + b.height * 0.4, b.z) > b.radius) continue;
    const impulse = Math.min(39, speed * 0.78 * Math.sqrt(f.def.mass));
    f.projectile = null;
    deliver(world, by, t, { kind: 'body', heavy: true, shot: true, stop: 0,
      damage: Math.round(impulse * 0.52), knock: [impulse, 7] }, b.vx / speed, b.vz / speed);
    b.vx *= 0.45;
    b.vz *= 0.45;
    break;
  }
}
