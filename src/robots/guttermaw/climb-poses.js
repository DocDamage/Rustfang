// Guttermaw goes up walls the way a thing in a tank does: mouth flat on the glass, stretch, stick, bunch up, pop.
import { AT, copyPose, pose } from '../pose.js';

const TOES = -1.2;

const STUCK = pose({
  hip: [0, -0.1, -0.5], hipRot: [-0.05, 0, 0], chest: [0.15, 0, 0], head: [0.05, 0],
  handL: [1.5, 0.7, 1.05], handR: [-1.5, 0.7, 1.05], elbowL: 0.9, elbowR: 0.9,
  footL: [0.75, 0.5, 0.55, TOES], footR: [-0.75, 0.5, 0.55, TOES], plant: 0,
});

const BUNCHED = pose({
  hip: [0, -0.1, -0.85], hipRot: [0.35, 0, 0], chest: [0.35, 0, 0], head: [-0.3, 0],
  handL: [1.6, 0.4, 1.1], handR: [-1.6, 0.4, 1.1], footL: [0.8, 1.05, 0.55, TOES], footR: [-0.8, 1.05, 0.55, TOES],
}, STUCK);

/** `phase` counts strides by distance: long, then short, like something with no bones. */
export function climb(out, c, phase, charging, s) {
  if (charging) return BUNCHED;
  copyPose(out, STUCK);
  const speed = Math.hypot(c.up, c.side);
  if (speed < 0.8) {
    // Hangs by the face alone. The rest of him breathes.
    const breath = Math.sin(s.now * 2.2);
    out[AT.hip + 2] -= 0.1 + breath * 0.1;
    out[AT.handL + 2] = 0.3;
    out[AT.handR + 2] = 0.3;
    out[AT.handL + 1] = -0.5 + breath * 0.15;
    out[AT.handR + 1] = -0.5 - breath * 0.15;
    return out;
  }
  const [dx, dy] = [-c.side / speed, c.up / speed];
  const u = (phase * 2) % 1;
  const long = Math.sin(u * Math.PI * 2) * 0.5 + 0.5; // 1 stretched out, 0 bunched
  out[AT.hipRot] = 0.4 * (1 - long) - 0.05;
  out[AT.chest] = 0.15 + 0.25 * (1 - long);
  out[AT.hip + 2] -= (1 - long) * 0.4;
  for (const [at, side] of [[AT.handL, 1], [AT.handR, -1]]) {
    out[at] += dx * 0.4 + side * (1 - long) * 0.2;
    out[at + 1] = 0.4 + dy * (0.2 + long * 0.7);
  }
  for (const at of [AT.footL, AT.footR]) {
    out[at] += dx * (0.5 - long) * 0.6;
    out[at + 1] = 0.45 + (1 - long) * 0.65 * Math.max(0.2, dy);
  }
  out[AT.hipRot + 2] = -dx * 0.8;
  out[AT.chest + 1] = Math.sin(phase * Math.PI * 2) * 0.16;
  return out;
}
