// Sawtooth does not climb walls. He runs up them, saw trailing, as if somebody had tipped the street on end.
import { AT, copyPose, pose } from '../pose.js';

const TOES = -1.2;

const SPRINT = pose({
  hip: [0, -0.25, -0.5], hipRot: [-0.75, 0, 0], chest: [0.3, 0, 0], head: [0.1, 0],
  handL: [0.75, 0.1, 0.5], handR: [-1.2, -0.5, -0.8], elbowL: 0.3, elbowR: 0.1,
  footL: [0.2, 0.6, 0.7, TOES], footR: [-0.2, 0.6, 0.7, TOES], plant: 0,
});

// Hung from the saw, bitten into the brickwork over his head, both feet against the wall.
const HANG = pose({
  hip: [0, -0.2, -0.45], hipRot: [-0.1, -0.45, 0], chest: [0, -0.35, 0.12], head: [0.1, -0.9],
  handL: [1.1, -0.4, -0.2], handR: [-0.5, 1.45, 0.75], elbowL: 0.3, elbowR: 0.2,
  footL: [0.3, 0.45, 0.7, TOES], footR: [-0.25, 1.0, 0.7, TOES], plant: 0,
});

const LOAD = pose({
  hip: [0, -0.75, -0.45], hipRot: [0.1, 0, 0], chest: [0.2, 0, 0], head: [-0.2, -0.6],
  footL: [0.3, 0.8, 0.7, TOES], footR: [-0.3, 0.8, 0.7, TOES],
}, HANG);

// Down again with the saw cutting a line in the wall to brake him.
const SLIDE = pose({
  hip: [0, -0.4, -0.55], hipRot: [-0.2, 0.3, 0], chest: [0, 0.1, 0], head: [0.4, 0.2],
  handL: [1.3, 0.7, -0.3], handR: [-0.45, 1.6, 0.8], footL: [0.35, 0.3, 0.72, TOES], footR: [-0.3, 0.7, 0.72, TOES],
}, HANG);

/** `phase` counts strides by distance, so his feet never slip. */
export function climb(out, c, phase, charging) {
  if (charging) return LOAD;
  const speed = Math.hypot(c.up, c.side);
  if (speed < 0.8) return HANG;
  if (c.up < -8) return SLIDE;
  copyPose(out, SPRINT);
  const [dx, dy] = [-c.side / speed, c.up / speed];
  const turn = phase * Math.PI * 2;
  for (const [at, way] of [[AT.footL, 0], [AT.footR, Math.PI]]) {
    const along = Math.cos(turn + way) * 0.85;
    out[at] += dx * along;
    out[at + 1] += dy * along;
    out[at + 2] -= Math.max(0, -Math.sin(turn + way)) * 0.75; // off the wall on the way back up
    out[at + 3] += Math.max(0, -Math.sin(turn + way)) * 0.6;
  }
  const swing = Math.sin(turn);
  out[AT.handL + 1] += swing * 0.6;
  out[AT.handR + 1] -= swing * 0.25;
  out[AT.chest + 1] = swing * 0.25;
  out[AT.hipRot] = dy > 0 ? -0.75 * dy : 0.5;
  out[AT.hipRot + 2] = -dx * 0.7;
  out[AT.hip + 1] += Math.abs(swing) * 0.12;
  out[AT.jetL] = 0.4;
  return out;
}
