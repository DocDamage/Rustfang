// Machwraith does not climb. He points himself up the wall, lights both burners and dares it to be tall enough.
import { AT, copyPose } from '../pose.js';
import { reaching } from './guard.js';

const TOES = -1.1;

const HANG = reaching({
  hip: [0, -0.15, -0.5], hipRot: [-0.05, -0.35, 0], chest: [0.05, -0.2, 0.08], head: [0.1, -0.8],
  left: [0.5, 4.5, 0.75], right: [-1.15, 2.7, -0.55], elbowL: 0.3, elbowR: 0.4,
  footL: [0.24, 0.9, 0.65, TOES], footR: [-0.24, 0.4, 0.65, TOES], plant: 0, jetL: 0.35, jetR: 0.35,
});

const LOAD = reaching({
  hip: [0, -0.8, -0.55], hipRot: [0.2, 0, 0], chest: [0.2, 0, 0], head: [-0.5, 0], left: [0.6, 3.4, 0.7],
  right: [-1.0, 2.3, -0.8], footL: [0.26, 1.0, 0.65, TOES], footR: [-0.26, 1.0, 0.65, TOES], plant: 0, jetL: 0.9,
  jetR: 0.9,
});

// Lying along it, arms back, toes just touching for the look of the thing.
const SURGE = reaching({
  hip: [0, 0.1, -0.35], hipRot: [-0.35, 0, 0], chest: [0.25, 0, 0], head: [-0.35, 0], left: [0.75, 2.5, -0.55],
  right: [-0.85, 2.7, -0.6], elbowL: 0.2, elbowR: 0.3, footL: [0.18, 0.2, 0.55, 0.9], footR: [-0.18, -0.1, 0.45, 1.0],
  plant: 0, jetL: 1.5, jetR: 1.5,
});

// Back down on the heels, spear trailing up the wall behind him, striking sparks.
const SLIDE = reaching({
  hip: [0, -0.5, -0.65], hipRot: [-0.3, 0.3, 0], chest: [0.1, 0.1, 0], head: [0.4, 0.2], left: [1.2, 3.6, 0.1],
  right: [-0.7, 4.3, 0.2], footL: [0.3, 0.2, 0.7, TOES], footR: [-0.28, 0.7, 0.7, TOES], plant: 0,
});

/** Long burns with one kick between them: up, tap, up, tap. */
export function climb(out, c, phase, charging) {
  if (charging) return LOAD;
  const speed = Math.hypot(c.up, c.side);
  if (speed < 0.8) return HANG;
  if (c.up < -8) return SLIDE;
  copyPose(out, SURGE);
  const [dx, dy] = [-c.side / speed, c.up / speed];
  const u = phase % 1;
  const kick = Math.max(0, 1 - Math.abs(u - 0.08) / 0.16); // the moment a foot does something
  const [foot, side] = Math.floor(phase) % 2 ? [AT.footL, 1] : [AT.footR, -1];
  out[foot + 1] += kick * 1.0 * Math.max(0.3, dy);
  out[foot + 2] += kick * 0.2;
  out[foot + 3] -= kick * 1.6;
  out[AT.hip + 1] += (kick * -0.25 + Math.sin(u * Math.PI) * 0.15) * dy;
  out[AT.hipRot + 1] = side * kick * 0.3;
  out[AT.hipRot + 2] = -dx * 1.0;
  out[AT.jetL] = 1.5 - kick;
  out[AT.jetR] = 1.5 - kick;
  if (dy < -0.3) out[AT.head] = 0.5;
  return out;
}
