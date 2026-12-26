// Blacktop walks up walls. One hand helps. The other one stays on the scabbard, in case it is raining up there.
import { AT, copyPose, pose } from '../pose.js';

const TOES = -0.95;

const HANG = pose({
  hip: [0, -0.1, -0.55], hipRot: [0.02, -0.15, 0], chest: [0.05, -0.1, 0], head: [-0.35, 0.2],
  handL: [0.55, -0.75, 0.35], handR: [-0.6, 1.0, 1.25], elbowL: 0.9, elbowR: 0.4,
  footL: [0.3, 1.0, 0.72, TOES], footR: [-0.32, 0.45, 0.72, TOES], plant: 0,
});

const LOAD = pose({
  hip: [0, -0.6, -0.75], hipRot: [0.35, 0, 0], chest: [0.2, 0, 0], head: [-0.6, 0], handR: [-0.6, 1.1, 1.2],
  footL: [0.32, 1.1, 0.72, TOES], footR: [-0.32, 0.9, 0.72, TOES],
}, HANG);

// Half turned away from the wall, looking down at the road as if it had asked him something.
const REST = pose({ hipRot: [-0.05, 0.6, 0], chest: [-0.05, 0.5, 0], head: [0.35, 0.8] }, HANG);

export function climb(out, c, phase, charging, s) {
  if (charging) return LOAD;
  const speed = Math.hypot(c.up, c.side);
  if (speed < 0.8) {
    copyPose(out, REST);
    out[AT.head + 1] += Math.sin(s.now * 0.6) * 0.3;
    return out;
  }
  copyPose(out, HANG);
  const [dx, dy] = [-c.side / speed, c.up / speed];
  for (const [foot, shift] of [[AT.footL, 0], [AT.footR, 0.5]]) {
    const u = (phase + shift) % 1;
    const step = u < 0.45 ? Math.sin((u / 0.45) * Math.PI * 0.5) : 1 - (u - 0.45) / 0.55; // up, then pushed down
    out[foot + 1] = 0.4 + step * 0.85 * dy;
    out[foot] += dx * (step - 0.5) * 0.9;
    out[foot + 2] = 0.72 - (u < 0.45 ? Math.sin((u / 0.45) * Math.PI) * 0.3 : 0);
  }
  const u = phase % 1;
  const reach = u < 0.4 ? Math.sin((u / 0.4) * Math.PI * 0.5) : 1 - (u - 0.4) / 0.6;
  out[AT.handR] += dx * (reach - 0.5) * 0.9;
  out[AT.handR + 1] = 0.5 + dy * reach * 0.8;
  out[AT.handR + 2] = 1.25 - Math.sin(Math.min(1, u / 0.4) * Math.PI) * 0.4;
  out[AT.hip + 1] += Math.sin(phase * Math.PI * 4) * 0.05;
  out[AT.hipRot + 2] = -dx * 0.25;
  if (dy < -0.3) out[AT.head] = 0.5;
  return out;
}
