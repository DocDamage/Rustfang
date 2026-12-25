// GALLOWS' Long Drop: the crane hook bites the best wall ahead, and he swings from it or reels himself in.
import { GEAR } from '../../config/traversal.js';
import { castSegment } from '../../physics/queries.js';
import { holdToRope } from '../swing.js';
import { readWish } from '../../robots/steering.js';

const H = GEAR.hook;
const LIFTS = [0.95, 0.75, 0.55, 0.36, 0.2];
const TURNS = [0, 0.18, -0.18, 0.4, -0.4, 0.7, -0.7];
const HAND = 3.4; // height the cable leaves from

/** Tries a fan of lines ahead and above, and keeps the bite that gives the best swing. */
function findBite(f, yaw, world, out) {
  const { x, y, z } = f.body;
  let best = 0;
  for (const lift of LIFTS) {
    for (const turn of TURNS) {
      const flat = Math.cos(lift) * H.range;
      const dx = Math.sin(yaw + turn) * flat;
      const dy = Math.sin(lift) * H.range;
      const dz = Math.cos(yaw + turn) * flat;
      const t = castSegment(world.colliders, x, y + HAND, z, x + dx, y + HAND + dy, z + dz);
      if (t >= 1 || t * H.range < 6 || t * dy + HAND < H.minRise) continue;
      const far = t * H.range;
      const score = 3 - Math.abs(far - 26) / 30 - Math.abs(turn) * 1.4 - Math.abs(lift - 0.7) * 0.7;
      if (score <= best) continue;
      best = score;
      out.x = x + dx * t;
      out.y = y + HAND + dy * t;
      out.z = z + dz * t;
    }
  }
  return best > 0;
}

export const HOOK = {
  start(f, cmd, world) {
    const g = f.gear;
    const w = readWish(cmd);
    const yaw = w.size > 0.3 ? Math.atan2(w.x, w.z) : cmd.aimYaw;
    if (!findBite(f, yaw, world, g)) return false;
    g.hooked = true;
    g.length = Math.hypot(g.x - f.body.x, g.y - f.body.y - HAND, g.z - f.body.z);
    world.events.emit('hook', f);
    return true;
  },
  tick(f, cmd, dt) {
    const b = f.body;
    const g = f.gear;
    const w = readWish(cmd);
    b.vy -= H.gravity * dt;
    b.vx += w.x * w.size * H.swing * dt;
    b.vz += w.z * w.size * H.swing * dt;
    const toward = w.size * (w.x * (g.x - b.x) + w.z * (g.z - b.z)) / Math.max(1, Math.hypot(g.x - b.x, g.z - b.z));
    g.length = Math.max(H.shortest, g.length - (toward > 0.6 ? H.reelHard : H.reel) * dt);
    const far = holdToRope(b, g.x, g.y, g.z, HAND, g.length, H.speed, dt);
    if (Math.hypot(b.vx, b.vz) > 5) f.yaw = Math.atan2(b.vx, b.vz);
    return g.length > H.shortest + 0.1 || far > H.shortest + 1.5;
  },
  /** Letting go flings him on along the swing. */
  stop(f) {
    const b = f.body;
    b.vx *= H.fling;
    b.vz *= H.fling;
    b.vy = Math.max(b.vy * H.fling, 0) + H.pop;
  },
};
