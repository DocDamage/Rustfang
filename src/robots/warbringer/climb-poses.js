// Warbringer climbs a building the way he takes a town: one limb moves at a time, and three hold.
import { AT, copyPose, pose } from '../pose.js';

const TOES = -0.85;

const HANG = pose({
  hip: [0, -0.1, -0.5], hipRot: [0.04, 0, 0], chest: [0.06, 0, 0], head: [-0.4, 0],
  handL: [1.05, 0.9, 1.25], handR: [-1.05, 0.8, 0.95], elbowL: 0.8, elbowR: 0.8,
  footL: [0.72, 0.6, 0.66, TOES], footR: [-0.72, 0.6, 0.66, TOES], plant: 0,
});

const LOAD = pose({
  hip: [0, -0.5, -0.7], hipRot: [0.24, 0, 0], chest: [0.2, 0, 0], head: [-0.6, 0], handL: [1.1, 1.1, 1.2],
  handR: [-1.1, 1.0, 0.95], footL: [0.76, 0.9, 0.66, TOES], footR: [-0.76, 0.9, 0.66, TOES],
}, HANG);

// Hanging by the left, gun pointing down at the street in case the street tries something.
const WATCH = pose({ handR: [-1.2, -0.9, -0.5], chest: [0, -0.5, 0], head: [0.3, -0.7] }, HANG);

/** Hand, opposite foot, other hand, other foot. No two at once. Regulations. */
export function climb(out, c, phase, charging, s) {
  if (charging) return LOAD;
  const speed = Math.hypot(c.up, c.side);
  if (speed < 0.8) {
    copyPose(out, WATCH);
    out[AT.head + 1] += Math.round(Math.sin(s.now * 0.9)) * 0.45; // looks left; looks right
    return out;
  }
  copyPose(out, HANG);
  const [dx, dy] = [-c.side / speed, c.up / speed];
  const limbs = [[AT.handL, 1, 1.05, 0.9], [AT.footR, 0, -0.72, 0.6], [AT.handR, 1, -1.05, 0.8],
    [AT.footL, 0, 0.72, 0.6]];
  limbs.forEach(([where, hand, x, y], i) => {
    const u = (phase + i * 0.25) % 1;
    const up = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75;
    const far = hand ? 1.3 : 0.8;
    out[where] = x + dx * (up - 0.5) * far * 0.7;
    out[where + 1] = y + dy * (up - 0.5) * far;
    if (u < 0.25) out[where + 2] -= Math.sin((u / 0.25) * Math.PI) * 0.35;
  });
  out[AT.hipRot + 2] = -dx * 0.2;
  out[AT.chest + 1] = Math.sin(phase * Math.PI * 2) * 0.12;
  if (dy < -0.3) out[AT.head] = 0.45;
  return out;
}
