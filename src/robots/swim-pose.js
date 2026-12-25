// In the water: arms sculling while it treads, and a front crawl once it is going somewhere.
import { SWIM } from '../config/swim.js';
import { clamp01, smooth } from '../core/maths.js';
import { AT, copyPose, pose } from './pose.js';

const TREAD = pose({
  hip: [0, -1.05, 0], hipRot: [0.12, 0, 0], chest: [0.05, 0, 0], head: [-0.2, 0],
  handL: [1.35, 0.15, 0.75], handR: [-1.35, 0.15, 0.75], elbowL: 0.6, elbowR: 0.6,
  footL: [0.4, 0.2, 0.25, 0.5], footR: [-0.4, 0.2, -0.2, 0.5], plant: 0,
});
const FLAT_OUT = 1.2; // radians it lies forward at full speed

/** One arm of the crawl: forward over the water, then down and back under it. Up is forward once it lies flat. */
function pull(out, at, elbow, side, turn, amount) {
  const reach = Math.cos(turn);
  const deep = Math.sin(turn);
  out[at] += (side * 0.75 - out[at]) * amount;
  out[at + 1] += (0.45 + reach * 1.45 - out[at + 1]) * amount;
  out[at + 2] += (0.25 + deep * 1.15 - out[at + 2]) * amount;
  out[elbow] += (deep < 0 ? 0.9 : 0.35) * amount * 0.6;
}

/** Written for Hellblock's proportions, like the climbing poses. */
export function swimPose(out, s) {
  copyPose(out, TREAD);
  const amount = smooth(clamp01((s.speed - 1) / 6));
  const beat = (s.now / SWIM.stroke) * Math.PI;
  const scull = Math.sin(s.now * 3.4) * (1 - amount);
  out[AT.hip + 1] += Math.sin(s.now * 2.1) * 0.12 - amount * 0.1;
  out[AT.handL] += scull * 0.45;
  out[AT.handR] -= scull * 0.45;
  pull(out, AT.handL, AT.elbowL, 1, beat, amount);
  pull(out, AT.handR, AT.elbowR, -1, beat + Math.PI, amount);
  const kick = Math.sin(s.now * (4 + amount * 11)) * (0.35 + amount * 0.2);
  out[AT.footL + 2] += kick;
  out[AT.footR + 2] -= kick;
  out[AT.footL + 3] += amount * 0.7;
  out[AT.footR + 3] += amount * 0.7;
  out[AT.chest + 1] = Math.sin(beat) * 0.35 * amount;
  out[AT.head] -= amount * 0.75;
  out[AT.spin] = FLAT_OUT * amount;
  out[AT.spin + 2] = Math.sin(beat) * 0.16 * amount;
  return out;
}
