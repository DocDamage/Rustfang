// HELLBLOCK's Afterburner: nitro bottles and forearm jets carry him up and wherever the stick points.
import { GEAR } from '../../config/traversal.js';
import { approach, turnToward, yawOf } from '../../core/maths.js';
import { readWish } from '../../robots/steering.js';

const R = GEAR.rockets;

export const ROCKETS = {
  start(f) {
    f.body.vy = Math.max(f.body.vy, 4);
  },
  tick(f, cmd, dt) {
    const b = f.body;
    const w = readWish(cmd);
    b.vy = approach(b.vy, R.rise, R.riseRate * dt);
    const speed = Math.max(R.speed, Math.hypot(b.vx, b.vz) - 20 * dt);
    b.vx = approach(b.vx, w.x * w.size * speed, R.accel * dt);
    b.vz = approach(b.vz, w.z * w.size * speed, R.accel * dt);
    if (w.size > 0.2) f.yaw = turnToward(f.yaw, yawOf(w.x, w.z), 9 * dt);
  },
};
