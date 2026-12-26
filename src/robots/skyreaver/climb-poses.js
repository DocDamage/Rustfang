// Skyreaver finds walls embarrassing. He goes up them on the tips of his toes and one hand, back arched, looking over
// his shoulder to see whether anybody is watching.
import { AT, copyPose, pose } from '../pose.js';

const TOES = -0.95;

const HANG = pose({
  hip: [0, 0.05, -0.55], hipRot: [-0.05, 0, 0], chest: [-0.12, 0, 0], head: [-0.35, 0],
  handL: [0.7, 1.25, 1.0], handR: [-0.7, 1.25, 1.0], elbowL: 0.5, elbowR: 0.5,
  footL: [0.3, 0.6, 0.55, TOES], footR: [-0.3, 0.6, 0.55, TOES], plant: 0,
});

const LOAD = pose({
  hip: [0, -0.7, -0.8], hipRot: [0.25, 0, 0], chest: [0.1, 0, 0], head: [-0.6, 0], handL: [0.8, 1.5, 0.95],
  handR: [-0.8, 1.5, 0.95], footL: [0.3, 1.0, 0.55, TOES], footR: [-0.3, 1.0, 0.55, TOES],
}, HANG);

// One hand on the wall. The other is being looked at.
const REST = pose({ handR: [-1.2, 0.2, -0.4], chest: [-0.05, -0.55, -0.08], head: [0.05, -0.9],
  footR: [-0.35, 0.2, 0.2, 0.3] }, HANG);

export function climb(out, c, phase, charging, s) {
  if (charging) return LOAD;
  const speed = Math.hypot(c.up, c.side);
  if (speed < 0.8) {
    copyPose(out, REST);
    out[AT.head] += Math.sin(s.now * 0.8) * 0.15;
    out[AT.handR + 1] += Math.sin(s.now * 1.6) * 0.06;
    return out;
  }
  copyPose(out, HANG);
  const [dx, dy] = [-c.side / speed, c.up / speed];
  for (const [hand, foot, side, late] of [[AT.handL, AT.footL, 1, 0], [AT.handR, AT.footR, -1, 0.5]]) {
    const u = (phase + late) % 1;
    const reach = u < 0.35 ? Math.sin((u / 0.35) * Math.PI * 0.5) : 1 - (u - 0.35) / 0.65;
    const off = u < 0.35 ? Math.sin((u / 0.35) * Math.PI) : 0;
    out[hand] = side * 0.62 + dx * (reach - 0.5) * 1.2;
    out[hand + 1] = 1.05 + dy * (reach - 0.5) * 1.5;
    out[hand + 2] = 1.0 - off * 0.45;
    out[foot] += dx * (0.5 - reach) * 0.7;
    out[foot + 1] = 0.6 + (1 - reach) * 0.9 * dy;
    out[foot + 2] -= (1 - off) * 0.02;
    out[AT.hipRot + 2] += side * (reach - 0.5) * 0.12;
    out[AT.chest + 1] -= side * (reach - 0.5) * 0.35;
  }
  out[AT.hipRot + 2] -= dx * 0.3;
  if (dy < -0.3) out[AT.head] = 0.5;
  return out;
}
