// Gallows does not climb. He throws the hook at something high up and has himself delivered, boots walking the wall.
import { AT, copyPose, pose } from '../pose.js';

const TOES = -1.2;

const HANG = pose({
  hip: [0.1, -0.15, -0.75], hipRot: [-0.35, -0.1, 0.05], chest: [0.1, -0.2, 0.18], head: [-0.4, 0.1],
  handL: [1.3, -0.5, 0.3], handR: [-0.7, 2.5, 0.75], elbowL: 0.5, elbowR: 0.3,
  footL: [0.42, 0.75, 0.75, TOES], footR: [-0.42, 0.35, 0.75, TOES], plant: 0,
});

const LOAD = pose({
  hip: [0, -0.7, -0.6], hipRot: [0.1, 0, 0], chest: [0.2, 0, 0.1], head: [-0.5, 0], handR: [-0.7, 2.2, 0.75],
  footL: [0.5, 0.8, 0.75, TOES], footR: [-0.5, 0.8, 0.75, TOES],
}, HANG);

/** `phase` counts strides by distance. Each one is a pull on the cable and two steps. */
export function climb(out, c, phase, charging, s) {
  if (charging) return LOAD;
  copyPose(out, HANG);
  const speed = Math.hypot(c.up, c.side);
  if (speed < 0.8) {
    // Swings a little, and looks at his nails.
    out[AT.hip] += Math.sin(s.now * 1.6) * 0.14;
    out[AT.hipRot + 2] += Math.sin(s.now * 1.6 + 0.4) * 0.1;
    out[AT.handL] = 0.7;
    out[AT.handL + 1] = 0.3;
    out[AT.handL + 2] = 0.8;
    out[AT.head + 1] = 0.5;
    return out;
  }
  const [dx, dy] = [-c.side / speed, c.up / speed];
  const pull = phase % 1;
  const heave = pull < 0.7 ? pull / 0.7 : 1 - (pull - 0.7) / 0.3;
  out[AT.handR + 1] = 2.95 - heave * 1.1;
  out[AT.handL + 1] = -0.4 + heave * 0.9;
  out[AT.hip + 2] -= heave * 0.2;
  [[AT.footL, 0], [AT.footR, 0.5]].forEach(([at, offset]) => {
    const u = (phase * 2 + offset) % 1;
    const along = u < 0.6 ? 0.5 - u / 0.6 : (u - 0.6) / 0.4 - 0.5;
    out[at] += dx * along * 0.7;
    out[at + 1] += dy * along * 0.8;
    if (u >= 0.6) out[at + 2] -= Math.sin(((u - 0.6) / 0.4) * Math.PI) * 0.35;
  });
  out[AT.hipRot + 2] = -dx * 0.4;
  if (dy < -0.3) out[AT.head] = 0.7;
  return out;
}
