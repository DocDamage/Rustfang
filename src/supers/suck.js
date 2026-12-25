// Pulling people in. They can still run, dodge, climb or drive; it only gets harder the nearer they are.
import { gapTo } from '../combat/hits.js';
import { lerp } from '../core/maths.js';

/** Whether `t` is in front of him and near enough to feel it. `least` is the cosine of how far to the side counts. */
export function inDraught(f, t, reach, least) {
  const [dx, dz] = [t.body.x - f.body.x, t.body.z - f.body.z];
  const gap = Math.hypot(dx, dz);
  if (gap > reach || Math.abs(t.body.y - f.body.y) > 9) return false;
  return gap < 3 || (dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw)) / gap > least;
}

/** One tick of it. `pull` is [at the edge, right in front of him] in metres a second. Returns everybody affected. */
export function drawIn(f, { reach, behind, pull, close }, dt, world) {
  const felt = [];
  const [x, z] = [f.body.x + Math.sin(f.yaw) * 1.4, f.body.z + Math.cos(f.yaw) * 1.4];
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || t.tie?.kind || !inDraught(f, t, reach, behind)) continue;
    if (!t.isDummy && (world.time < t.evade.safe || t.climb.active)) continue;
    felt.push(t);
    const gap = gapTo(t, x, t.body.y, z);
    if (gap < close * 0.5) continue;
    const [dx, dz] = [x - t.body.x, z - t.body.z];
    const far = Math.hypot(dx, dz) || 1;
    const speed = lerp(pull[1], pull[0], Math.min(1, far / reach)) * (t.body.grounded ? 1 : 1.25);
    const step = Math.min(far, speed * dt);
    t.body.x += (dx / far) * step;
    t.body.z += (dz / far) * step;
    if (!t.body.grounded) t.body.y += (f.body.y + 1 - t.body.y) * Math.min(1, dt * 2.5);
  }
  return felt;
}

/** Loose things in the air come too, and do not come back. Returns how many went down this tick. */
export function swallowShots(f, { reach, wide, swallow, pull }, dt, world) {
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const [mx, my, mz] = [b.x + sin * 2.4, b.y + 1, b.z + cos * 2.4];
  let count = 0;
  for (const pool of [world.shots, world.flyers]) {
    for (const s of pool) {
      if (s.life <= 0 || s.by === f || s.kind === 'cortege') continue;
      const [dx, dy, dz] = [mx - s.x, my - s.y, mz - s.z];
      const gap = Math.hypot(dx, dy, dz);
      if (gap > reach || (gap > swallow && -(dx * sin + dz * cos) / gap < wide)) continue;
      if (gap < swallow) {
        s.life = 0;
        count += 1;
        world.events.emit('swallowed', { by: f, x: s.x, y: s.y, z: s.z, count });
        continue;
      }
      const k = Math.min(1, dt * 7);
      s.vx += ((dx / gap) * pull - s.vx) * k;
      s.vy += ((dy / gap) * pull - s.vy) * k;
      s.vz += ((dz / gap) * pull - s.vz) * k;
      s.stuck = false;
    }
  }
  return count;
}
