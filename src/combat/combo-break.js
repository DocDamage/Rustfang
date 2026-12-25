// Shield pressed while being beaten up: a burst that throws everyone off, for half the turbo meter.
import { BREAK } from '../config/evade.js';
import { spendTurbo } from '../core/turbo.js';

/** Returns true when the fighter got free. */
export function breakFree(f, world) {
  if (f.state === 'down' || !spendTurbo(f, BREAK.cost)) return false;
  const b = f.body;
  f.state = 'ok';
  f.hitstop = 0;
  f.wallHits = 0;
  Object.assign(f.hurt, { time: 0, safe: world.time + BREAK.safe });
  if (!b.grounded) b.vy = Math.max(b.vy, 4);
  for (const t of world.targets) {
    if (t === f || !t.canBeHit()) continue;
    const dx = t.body.x - b.x;
    const dz = t.body.z - b.z;
    const gap = Math.hypot(dx, t.body.y - b.y, dz);
    if (gap > BREAK.radius || gap < 0.01) continue;
    t.reel(BREAK.stun, { from: f, damage: 0, kind: 'knock', vx: (dx / gap) * BREAK.push, vy: BREAK.lift,
      vz: (dz / gap) * BREAK.push, stop: 0.08, time: world.time });
  }
  world.events.emit('break', f);
  return true;
}
