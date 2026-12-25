// PALLBEARER's Shroud wings: push on to dive, pull back to trade speed for height, tap again to flap.
import { GEAR } from '../../config/traversal.js';
import { approach, clamp, turnToward, yawOf } from '../../core/maths.js';
import { spendTurbo } from '../../core/turbo.js';
import { readWish } from '../../robots/steering.js';

const W = GEAR.wings;

export const WINGS = {
  start(f) {
    const b = f.body;
    // A fall becomes forward speed as the wings catch it.
    const speed = Math.min(W.dive, Math.hypot(b.vx, b.vz) + Math.max(0, -b.vy) * 0.6);
    f.gear.speed = Math.max(speed, 14);
    if (b.vy < W.flap && spendTurbo(f, W.flapCost)) b.vy = W.flap;
    if (Math.hypot(b.vx, b.vz) > 4) f.yaw = yawOf(b.vx, b.vz);
  },
  tick(f, cmd, dt) {
    const b = f.body;
    const g = f.gear;
    const w = readWish(cmd);
    const ahead = w.size * (w.x * Math.sin(f.yaw) + w.z * Math.cos(f.yaw));
    const pulling = ahead < -0.35;
    if (w.size > 0.2 && !pulling) f.yaw = turnToward(f.yaw, yawOf(w.x, w.z), W.turn * w.size * dt);
    const diving = clamp(ahead, 0, 1) * (cmd.aimPitch < -0.12 ? 1 : 0.35);
    if (pulling) {
      const lift = clamp((g.speed - 12) / 14, 0, 1);
      g.speed = approach(g.speed, 10, 17 * dt);
      b.vy = approach(b.vy, W.swoop * lift - W.sink * (1 - lift), 60 * dt);
    } else {
      const goal = W.cruise + (W.dive - W.cruise) * diving;
      g.speed = approach(g.speed, goal, (g.speed < goal ? W.accel : 6) * dt);
      b.vy = approach(b.vy, -W.sink - (W.diveSink - W.sink) * diving, 26 * dt);
    }
    b.vx = Math.sin(f.yaw) * g.speed;
    b.vz = Math.cos(f.yaw) * g.speed;
  },
};
