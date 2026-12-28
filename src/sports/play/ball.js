// A ball in the open: gravity, bounces, throws that arrive on time, and who has it.
import { BALLS } from '../balls.js';

const G = 9.81;

export function createBall(kind) {
  return { kind, spec: BALLS[kind], x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, spin: 0,
    holder: null, last: null, to: null, arrive: 0, free: 0, bounces: 0 };
}

/** Puts the ball in a man's hands. */
export function give(ball, man) {
  Object.assign(ball, { holder: man, last: man, to: null, vx: 0, vy: 0, vz: 0, bounces: 0 });
}

/** The ball is about here while somebody has it. The picture shows exactly where. */
export function carryBall(ball) {
  const { holder } = ball, { body: b, f } = holder;
  ball.x = b.x + Math.sin(f.yaw) * 0.42;
  ball.z = b.z + Math.cos(f.yaw) * 0.42;
  ball.y = b.y + holder.height * 0.55 + holder.lift;
  ball.vx = b.vx;
  ball.vz = b.vz;
}

/** Lets go of the ball so that it gets to `to` after `time` seconds. */
export function launch(ball, from, to, time) {
  Object.assign(ball, from, { holder: null, to: null, free: 0, bounces: 0,
    vx: (to.x - from.x) / time, vz: (to.z - from.z) / time, vy: (to.y - from.y) / time + (G * time) / 2 });
}
export const letGo = (ball, vx, vy, vz) => (
  Object.assign(ball, { holder: null, to: null, free: 0, bounces: 0, vx, vy, vz }));

/** Moves a free ball and returns 'bounce' when it hit the floor hard enough to be heard. */
export function tickBall(ball, dt, { drag = 0, grass = 1, floor = 0 } = {}) {
  const { spec } = ball;
  ball.free += dt;
  const k = drag ? Math.exp(-drag * dt * Math.hypot(ball.vx, ball.vy, ball.vz)) : 1;
  ball.vx *= k;
  ball.vz *= k;
  ball.vy = ball.vy * k - G * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  ball.spin += dt * (2 + Math.hypot(ball.vx, ball.vz) * 1.4);
  if (ball.y > floor + spec.radius) return '';
  ball.y = floor + spec.radius;
  const hit = -ball.vy;
  ball.vy = hit > 0.9 ? hit * spec.bounce * grass : 0;
  const keep = hit > 0.9 ? 0.82 : Math.exp(-1.4 * dt / grass);
  ball.vx *= keep;
  ball.vz *= keep;
  if (hit <= 0.9) return '';
  ball.bounces++;
  // An egg never bounces the same way twice.
  if (spec.long) {
    const kick = Math.sin(ball.spin * 7) * 0.35;
    [ball.vx, ball.vz] = [ball.vx + ball.vz * kick, ball.vz - ball.vx * kick];
  }
  return 'bounce';
}

/** Keeps a pass on course for somebody who is still running. `y` is the height it is wanted at. */
export function home(ball, target, y, now) {
  const left = ball.arrive - now;
  if (left < 0.04) return;
  ball.vx = (target.x - ball.x) / left;
  ball.vz = (target.z - ball.z) / left;
  ball.vy = (y - ball.y) / left + (G * left) / 2;
}

/** Where and when the ball comes down to height `y`, ignoring everything in its way. */
export function landing(ball, y = 1.6) {
  const a = ball.vy * ball.vy + 2 * G * (ball.y - y);
  const time = a > 0 ? Math.max(0, (ball.vy + Math.sqrt(a)) / G) : 0;
  return { x: ball.x + ball.vx * time, z: ball.z + ball.vz * time, time };
}
export const distanceTo = (ball, p, y = ball.y) => Math.hypot(ball.x - p.x, ball.z - p.z, ball.y - y);
