// Sawtooth's finisher: slash, slash back, saw set down on the crown of the head, and then all his weight on it.
import { smooth } from '../../core/maths.js';
import { AT, mixPose, pose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD } from './guard.js';

const SET = pose({
  hip: [0, 0.1, 0.35], hipRot: [0.1, 0.1, 0], chest: [0.05, 0, 0], head: [0.1, 0],
  handL: [0.05, 1.05, 1.0], handR: [-0.35, 1.25, 1.15], elbowL: 0.7, elbowR: 0.7,
  footL: [0.35, 0.1, -0.5, 0.6], footR: [-0.3, 0, 0.55, 0], plant: 0,
}, GUARD);

const HALF = pose({
  hip: [0, -0.4, 0.4], hipRot: [0.25, 0.1, 0], chest: [0.35, 0, 0], handL: [0.05, 0.3, 1.25],
  handR: [-0.35, 0.45, 1.4],
}, SET);

const OUT = pose({
  hip: [0, -1.15, 0.2], hipRot: [0.4, 0.1, 0], chest: [0.6, 0, 0], head: [-0.4, 0], handL: [0.1, -0.75, 1.1],
  handR: [-0.35, -0.9, 1.25], footL: [0.45, 0, -0.75, 0.5], footR: [-0.4, 0, 0.7, 0],
}, SET);

const BEATS = [
  [GUARD, ATTACKS.cross.wind, ATTACKS.cross.hit], [ATTACKS.cross.hit, ATTACKS.hook.wind, ATTACKS.hook.hit],
  [ATTACKS.hook.hit, ATTACKS.guardBreak.wind, SET], [SET, SET, HALF], [HALF, HALF, OUT],
];

export function finish(out, s, f, beat, k) {
  const [from, wind, hit] = BEATS[beat];
  if (k < 0.5) mixPose(out, from, wind, smooth(k * 2));
  else mixPose(out, wind, hit, (k * 2 - 1) ** (beat < 3 ? 2 : 1));
  if (beat < 3) return 110;
  // The saw fights him all the way down.
  out[AT.handR + 1] += Math.sin(s.now * 90) * 0.05;
  out[AT.handL + 1] += Math.sin(s.now * 84) * 0.05;
  out[AT.chest + 2] += Math.sin(s.now * 71) * 0.03;
  out[AT.hip] += Math.sin(s.now * 63) * 0.03;
  return 80;
}
