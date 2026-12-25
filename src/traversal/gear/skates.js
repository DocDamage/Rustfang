// SAWTOOTH's Blade skates: both wheels drop to the feet. Fast on the ground, and walls are just more ground.
import { GEAR } from '../../config/traversal.js';
import { approach, turnToward, yawOf } from '../../core/maths.js';
import { readWish } from '../../robots/steering.js';

const S = GEAR.skates;

export const SKATES = {
  start: () => true,
  tick(f, cmd, dt) {
    const b = f.body;
    const w = readWish(cmd);
    const speed = Math.hypot(b.vx, b.vz);
    let yaw = speed > 3 ? yawOf(b.vx, b.vz) : f.yaw;
    if (w.size > 0.2) yaw = turnToward(yaw, yawOf(w.x, w.z), S.turn * (speed < 10 ? 3 : 1) * dt);
    const goal = w.size > 0.2 ? Math.max(S.speed, b.grounded ? 0 : speed) : speed * 0.985;
    const next = approach(speed, goal, S.accel * dt);
    b.vx = Math.sin(yaw) * next;
    b.vz = Math.cos(yaw) * next;
    if (!b.grounded) b.vy -= S.gravity * dt;
    f.yaw = turnToward(f.yaw, yaw, 14 * dt);
  },
  stop(f) {
    if (f.body.grounded) {
      f.body.vy = S.hop;
      f.body.grounded = false;
    }
  },
  touch: () => true,
};
