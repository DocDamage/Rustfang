// On a wall Hellblock punches himself handholds, and rockets upward when he is moving fast.
import { CLIMB } from '../../config/climb.js';
import { RIG } from '../../config/rig.js';
import { clamp, clamp01 } from '../../core/maths.js';
import { AT, copyPose, pose } from '../pose.js';

const TOES_UP = -1.15;
const GRIP = 0.88; // how far the wall is from the chest when a fist is buried in it

const HOLD = pose({
  hip: [0, -0.1, -0.42], hipRot: [0.02, 0, 0], chest: [0.06, 0, 0], head: [-0.3, 0],
  handL: [0.8, 1.05, GRIP], handR: [-0.8, 0.5, GRIP], elbowL: 0.5, elbowR: 0.5,
  footL: [0.52, 0.35, 0.68, TOES_UP], footR: [-0.52, 0.85, 0.68, TOES_UP], plant: 0,
});

// Hanging by one fist, turned to look over the street.
export const HANG = pose({
  hip: [0.12, -0.15, -0.5], hipRot: [0, -0.55, 0.05], chest: [0, -0.5, 0.1], head: [0.1, -0.9],
  handL: [0.45, 1.25, 1.15], handR: [-1.15, -0.35, 0.35], footL: [0.5, 0.3, 0.68, TOES_UP],
  footR: [-0.6, 0.75, 0.62, TOES_UP],
}, HOLD);

const ROCKET = pose({
  hip: [0, 0, -0.35], hipRot: [0.12, 0, 0], chest: [0.05, 0, 0], head: [-0.45, 0],
  handL: [0.55, 1.7, 0.55], handR: [-0.55, 1.7, 0.55], jetL: 1.3, jetR: 1.3,
  footL: [0.42, 0.25, 0.5, 0.4], footR: [-0.42, 0.05, 0.42, 0.6],
}, HOLD);

const SLIDE = pose({
  hip: [0, -0.35, -0.55], hipRot: [-0.15, 0, 0], chest: [-0.05, 0, 0], head: [0.35, 0.3],
  handL: [0.95, 1.45, 1.0], handR: [-0.95, 1.4, 1.0], elbowL: 0.7, elbowR: 0.7,
  footL: [0.75, 0.55, 0.72, TOES_UP], footR: [-0.75, 0.4, 0.72, TOES_UP],
}, HOLD);

const LOAD = pose({
  hip: [0, -0.55, -0.55], hipRot: [0.1, 0, 0], chest: [0.1, 0, 0], head: [-0.2, -0.6],
  footL: [0.55, 0.75, 0.68, TOES_UP], footR: [-0.55, 0.75, 0.68, TOES_UP],
}, HOLD);

/** One limb's cycle: held against the wall while the body passes it, then pulled out and driven in ahead. */
function limb(out, at, phase, stance, x, y, z, dx, dy, pull, tuck) {
  const half = (RIG.climbStep * stance) / 2;
  let along;
  let away = 0;
  if (phase < stance) {
    along = half - (phase / stance) * half * 2;
  } else {
    const u = (phase - stance) / (1 - stance);
    along = -half + clamp01(u * 1.25) * half * 2;
    away = Math.sin(clamp01(u) * Math.PI) ** 0.7;
  }
  out[at] = x + dx * along;
  out[at + 1] = y + dy * along + away * tuck;
  out[at + 2] = z - away * pull;
  return away;
}

/**
 * Writes the climbing pose. `phase` counts handholds by distance climbed, so fists never slide.
 * Returns the pose to use; `out` is only written for the punching climb.
 */
export function climbPose(out, climb, phase, charging) {
  if (charging) return LOAD;
  if (climb.up > CLIMB.speedUp + 2.5) return ROCKET;
  if (climb.up < -CLIMB.speedDown * 0.6 - 4) return SLIDE;
  const speed = Math.hypot(climb.up, climb.side);
  if (speed < 0.8) return HANG;
  copyPose(out, HOLD);
  const dx = -climb.side / speed;
  const dy = climb.up / speed;
  const cycle = phase % 1;
  const other = (phase + 0.5) % 1;
  const left = limb(out, AT.handL, cycle, 0.55, 0.78, 0.85, GRIP, dx, dy, 0.95, -0.25);
  const right = limb(out, AT.handR, other, 0.55, -0.78, 0.85, GRIP, dx, dy, 0.95, -0.25);
  limb(out, AT.footL, other, 0.6, 0.5, 0.55, 0.68, dx, dy * 0.8, 0.35, 0.1);
  limb(out, AT.footR, cycle, 0.6, -0.5, 0.55, 0.68, dx, dy * 0.8, 0.35, 0.1);
  out[AT.jetL] = left * 0.8;
  out[AT.jetR] = right * 0.8;
  const sway = Math.sin(cycle * Math.PI * 2);
  out[AT.chest + 1] = -sway * 0.28;
  out[AT.chest + 2] = sway * 0.12;
  out[AT.hipRot + 1] = sway * 0.16;
  out[AT.head] = clamp(-0.45 * dy, -0.5, 0.4);
  out[AT.head + 1] = dx * 0.6;
  return out;
}
