// GREASE TRAP's Meatball: curls up and bounces off everything. Letting go drops it straight down as a slam.
import { GEAR } from '../../config/traversal.js';
import { strikeSphere } from '../../combat/hits.js';
import { readWish } from '../../robots/steering.js';

const M = GEAR.meatball;
const BONK = { damage: 6, knock: [13, 9], heavy: true, stop: 0.05 };

function bonk(f, world) {
  strikeSphere(world, f, [], BONK, f.body.x, f.body.y + 1.6, f.body.z, 2.6);
  world.events.emit('bounce', f);
}

export const MEATBALL = {
  start(f) {
    f.body.vy = Math.max(f.body.vy, 6);
  },
  tick(f, cmd, dt) {
    const b = f.body;
    const w = readWish(cmd);
    b.vy -= M.gravity * dt;
    b.vx += w.x * w.size * M.accel * dt;
    b.vz += w.z * w.size * M.accel * dt;
    const speed = Math.hypot(b.vx, b.vz);
    if (speed > M.speed) {
      b.vx *= M.speed / speed;
      b.vz *= M.speed / speed;
    }
    if (speed > 3) f.yaw = Math.atan2(b.vx, b.vz);
  },
  stop(f) {
    if (f.body.grounded) return;
    f.body.vy = -M.slam;
    f.body.vx *= 0.25;
    f.body.vz *= 0.25;
    f.slam = true;
  },
  touch(f, vx, vy, vz, world) {
    const b = f.body;
    const { wall } = b;
    if (wall.hit) {
      const into = vx * wall.nx + vz * wall.nz;
      if (into < -3) {
        b.vx = (vx - 2 * into * wall.nx) * 0.96;
        b.vz = (vz - 2 * into * wall.nz) * 0.96;
        b.vy = Math.max(b.vy, M.least * 0.8);
        bonk(f, world);
      }
    }
    if (b.grounded) {
      b.vy = Math.min(M.most, Math.max(M.least, -vy * M.bounce));
      b.vx *= 1 + M.push / 38;
      b.vz *= 1 + M.push / 38;
      b.grounded = false;
      bonk(f, world);
    }
    return true;
  },
};
