// Pallbearer crawls up walls like a spider: flat against them, elbows and knees out sideways, head turned right round
// to
// see who is watching.
import { AT, copyPose, pose } from '../pose.js';

const TOES = -1.25;
const REST = {
  handL: [1.75, 1.0, 0.62], handR: [-1.75, 0.85, 0.62], footL: [1.15, 1.05, 0.72, TOES],
    footR: [-1.15, 0.85, 0.72, TOES],
};

const CLING = pose({
  hip: [0, -0.75, -0.28], hipRot: [0.12, 0, 0], chest: [0.12, 0, 0], head: [-0.2, 2.5], elbowL: -1.1, elbowR: 1.1,
  ...REST, plant: 0,
});

// Drawn right in, all four legs under him.
const LOAD = pose({
  hip: [0, -0.95, -0.55], chest: [0.35, 0, 0], head: [-0.7, 0], handL: [1.2, 0.35, 0.65], handR: [-1.2, 0.3, 0.65],
  footL: [0.95, 0.9, 0.72, TOES], footR: [-0.95, 0.8, 0.72, TOES],
}, CLING);

// Which limb moves when: opposite corners together.
const LEGS = [[AT.handL, 0], [AT.footR, 0.08], [AT.handR, 0.5], [AT.footL, 0.58]];

/** `phase` counts strides by distance, so nothing slips. */
export function climb(out, c, phase, charging, s) {
  if (charging) return LOAD;
  copyPose(out, CLING);
  const speed = Math.hypot(c.up, c.side);
  if (speed < 0.8) {
    out[AT.head + 1] = 2.5 + Math.sin(s.now * 1.3) * 0.4;
    out[AT.handL + 2] -= Math.max(0, Math.sin(s.now * 2.1)) * 0.12; // one finger, tapping
    return out;
  }
  const [dx, dy] = [-c.side / speed, c.up / speed];
  for (const [at, offset] of LEGS) {
    const u = (phase + offset) % 1;
    const along = u < 0.7 ? 0.5 - u / 0.7 : (u - 0.7) / 0.3 - 0.5; // on the wall most of the time, then a quick reach
    out[at] += dx * along * 1.5;
    out[at + 1] += dy * along * 1.5;
    if (u >= 0.7) out[at + 2] -= Math.sin(((u - 0.7) / 0.3) * Math.PI) * 0.7;
  }
  const sway = Math.sin(phase * Math.PI * 2);
  out[AT.hipRot + 2] = -dx * 0.5 + sway * 0.16;
  out[AT.chest + 2] = -sway * 0.22;
  out[AT.hip] += sway * 0.12;
  out[AT.head] = dy < -0.3 ? 0.6 : -0.75;
  out[AT.head + 1] = dy < -0.3 ? 0 : sway * 0.35;
  return out;
}
