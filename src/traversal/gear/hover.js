// GUTTERMAW's Blowback: the vacuum runs backwards and he rides the blast over anything.
import { GEAR } from '../../config/traversal.js';
import { approach, clamp, turnToward, yawOf } from '../../core/maths.js';
import { footingAt } from '../../physics/queries.js';
import { readWish } from '../../robots/steering.js';

const V = GEAR.hover;
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

export const HOVER = {
  start(f) {
    f.body.vy = Math.max(f.body.vy, V.kick);
  },
  tick(f, cmd, dt, world) {
    const b = f.body;
    const w = readWish(cmd);
    footingAt(world.colliders, b.x + b.vx * 0.12, b.z + b.vz * 0.12, b.y + 1, b.step, 0.4, b.draft, ground);
    const gap = b.y - ground.y;
    if (gap < V.height * 1.6) b.vy += clamp((V.height - gap) * V.spring - b.vy * V.damp, -40, 90) * dt;
    else b.vy = approach(b.vy, -V.sink, 45 * dt);
    b.vx = approach(b.vx, w.x * w.size * V.speed, V.accel * dt);
    b.vz = approach(b.vz, w.z * w.size * V.speed, V.accel * dt);
    if (w.size > 0.2) f.yaw = turnToward(f.yaw, yawOf(w.x, w.z), 7 * dt);
  },
  /** Brushing a low obstacle does not end the ride; a wall he can hold does. */
  touch: (f) => f.body.grounded || (f.body.wall.shape && f.body.wall.shape.maxY < f.body.y + 1.5),
};
