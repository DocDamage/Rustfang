// Skidrift does not climb. He runs, and it happens to be up.
import { AT, copyPose, pose } from '../pose.js';

const TOES = -1.1;

// Side on to the bricks, both blades in the mortar.
const HANG = pose({
  hip: [0, -0.1, -0.35], hipRot: [0.0, 0.25, 0], chest: [0.05, 0.2, 0], head: [-0.3, -0.3],
  handL: [0.75, 0.75, 0.85], handR: [-0.8, 0.35, 0.85], elbowL: 0.5, elbowR: 0.6,
  footL: [0.3, 0.7, 0.55, TOES], footR: [-0.3, 0.3, 0.55, TOES], plant: 0,
});

const LOAD = pose({
  hip: [0, -0.6, -0.5], hipRot: [0.3, 0, 0], chest: [0.2, 0, 0], head: [-0.6, 0], handL: [0.7, 1.0, 0.8],
  handR: [-0.7, 1.0, 0.8], footL: [0.35, 0.95, 0.5, TOES], footR: [-0.35, 1.2, 0.5, TOES],
}, HANG);

// One hand is enough. The other one shows how little he is thinking about it.
const REST = pose({ handL: [0.95, -0.5, 0.35], elbowL: 1.4, chest: [0.0, 0.7, 0.1], hipRot: [0, 0.6, 0],
  head: [-0.05, 0.6], footL: [0.35, 0.35, 0.1, -0.2] }, HANG);

export function climb(out, c, phase, charging, s) {
  if (charging) return LOAD;
  const speed = Math.hypot(c.up, c.side);
  if (speed < 0.8) {
    copyPose(out, REST);
    out[AT.head + 1] += Math.sin(s.now * 1.4) * 0.35;
    out[AT.footL + 3] -= Math.max(0, Math.sin(s.now * 13)) * 0.3; // well?
    return out;
  }
  copyPose(out, HANG);
  const [dx, dy] = [-c.side / speed, c.up / speed];
  for (const [hand, foot, side, lag] of [[AT.handL, AT.footL, 1, 0], [AT.handR, AT.footR, -1, 0.5]]) {
    const u = (phase + lag) * Math.PI * 2;
    const reach = Math.cos(u);
    const off = Math.max(0, Math.sin(u)); // away from the wall while it moves on
    out[hand] = side * 0.62 + dx * reach * 0.5;
    out[hand + 1] = 0.65 + dy * reach * 0.75;
    out[hand + 2] = 0.95 - off * 0.45;
    out[foot] = side * 0.24 - dx * reach * 0.4;
    out[foot + 1] = 0.75 - dy * reach * 0.6;
    out[foot + 2] = 0.55 - off * 0.35;
  }
  out[AT.hip] += Math.sin(phase * Math.PI * 2) * 0.12;
  out[AT.hipRot + 1] = Math.sin(phase * Math.PI * 2) * 0.35;
  out[AT.hipRot + 2] = -dx * 0.45;
  if (dy < -0.3) out[AT.head] = 0.5;
  return out;
}
