// SKYREAVER's Holding Pattern: he stays exactly as high as he was. It costs him, and he may not climb.
import { GEAR } from '../../config/traversal.js';
import { approach, turnToward, yawOf } from '../../core/maths.js';
import { readWish } from '../../robots/steering.js';

const V = GEAR.vtol;

export const VTOL = {
  start(f) {
    f.body.vy = Math.min(V.kick, Math.max(0, f.body.vy));
  },
  tick(f, cmd, dt) {
    const b = f.body;
    const w = readWish(cmd);
    b.vy = approach(b.vy, -V.sink, V.settle * dt);
    b.vx = approach(b.vx, w.x * w.size * V.speed, V.accel * dt);
    b.vz = approach(b.vz, w.z * w.size * V.speed, V.accel * dt);
    if (w.size > 0.2) f.yaw = turnToward(f.yaw, yawOf(w.x, w.z), 7 * dt);
  },
  touch: (f) => !f.body.grounded && f.body.wall.shape && f.body.wall.shape.maxY < f.body.y + 1.5,
};
