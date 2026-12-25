// Grease Trap does not look for handholds. He makes them: a fist goes in up to the wrist, and he pulls.
import { AT, copyPose, pose } from '../pose.js';

const TOES = -1.1;

const HANG = pose({
  hip: [0, -0.1, -0.55], hipRot: [0.12, 0, 0], chest: [0.05, 0, 0], head: [-0.35, 0],
  handL: [1.35, 1.4, 1.2], handR: [-1.35, 0.7, 1.2], elbowL: 0.7, elbowR: 0.7,
  footL: [0.85, 0.75, 0.75, TOES], footR: [-0.85, 0.35, 0.75, TOES], plant: 0,
});

const LOAD = pose({
  hip: [0, -0.5, -0.75], hipRot: [0.3, 0, 0], chest: [0.2, 0, 0], head: [-0.6, 0], handL: [1.4, 1.1, 1.2],
  handR: [-1.4, 1.1, 1.2], footL: [0.9, 0.95, 0.75, TOES], footR: [-0.9, 0.95, 0.75, TOES],
}, HANG);

const REST = pose({ handR: [-1.5, -1.0, -0.2], chest: [0.05, -0.5, -0.15], head: [-0.2, -0.7] }, HANG);

/** One arm at a time: back over the shoulder, in through the brick, and haul. */
export function climb(out, c, phase, charging, s) {
  if (charging) return LOAD;
  const speed = Math.hypot(c.up, c.side);
  if (speed < 0.8) {
    // Hangs off one hand, and looks for whoever he was chasing.
    copyPose(out, REST);
    out[AT.head + 1] += Math.sin(s.now * 1.3) * 0.5;
    out[AT.hipRot + 2] += Math.sin(s.now * 1.7) * 0.05;
    return out;
  }
  copyPose(out, HANG);
  const [dx, dy] = [-c.side / speed, c.up / speed];
  for (const [at, foot, side, offset] of [[AT.handL, AT.footR, 1, 0], [AT.handR, AT.footL, -1, 0.5]]) {
    const u = (phase + offset) % 1;
    if (u < 0.62) {
      const k = u / 0.62; // the fist stays where it went in, and he goes past it
      out[at] = side * 1.35 + dx * (0.7 - k * 1.4);
      out[at + 1] = 1.1 + dy * (0.9 - k * 1.7);
      out[at + 2] = 1.25;
    } else {
      const k = (u - 0.62) / 0.38;
      const wind = Math.sin(Math.min(1, k * 1.35) * Math.PI); // all the way back first
      out[at] = side * (1.35 + wind * 0.5) + dx * (k * 1.4 - 0.7);
      out[at + 1] = 1.1 + dy * (k * 1.7 - 0.8) + wind * 0.5;
      out[at + 2] = 1.25 - wind * 1.7;
    }
    const step = (phase + offset + 0.25) % 1;
    out[foot + 1] += dy * (step < 0.6 ? 0.35 - (step / 0.6) * 0.7 : ((step - 0.6) / 0.4) * 0.7 - 0.35);
  }
  const heave = Math.sin(phase * Math.PI * 2);
  out[AT.chest + 1] += heave * 0.4;
  out[AT.chest + 2] += heave * 0.14;
  out[AT.hip] += heave * 0.16;
  if (dy < -0.3) out[AT.head] = 0.6;
  return out;
}
