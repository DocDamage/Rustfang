// Sawtooth's cyclone, and the half second of standing still that is the worst part of Thousand Cuts.
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose, pose } from '../pose.js';
import { GUARD } from './guard.js';

const TURN = Math.PI * 2;

const SPIN = pose({
  hip: [0, -0.25, 0], hipRot: [0.1, 0, 0], chest: [0.08, 0, 0], head: [0, 0],
  handL: [1.75, 0.45, 0], handR: [-2.0, 0.35, 0.1], elbowL: 0, elbowR: 0,
  footL: [0.2, 0.25, 0, 0.5], footR: [-0.9, 1.1, 0.2, 0], plant: 0,
});

// The draw: weight back, thumb on the starter.
const DRAW = pose({
  hip: [0, -0.7, -0.2], hipRot: [0.2, 0.7, 0], chest: [0.25, -0.2, 0], head: [-0.05, -0.2],
  handL: [-0.2, -0.45, 0.75], handR: [-0.95, -0.35, -0.5], elbowR: 0.6,
}, GUARD);

const SLASH = pose({
  hip: [0, -0.7, 0.4], hipRot: [0.3, 0.6, 0], chest: [0.2, 0.7, 0], handL: [1.4, 0.4, -0.9], handR: [-0.2, 0.4, 1.6],
  footL: [0.3, 0.1, -1.2, 0.6], footR: [-0.25, 0.05, 1.25, 0], plant: 0,
}, GUARD);

// Back turned, one knee down, the bar slid home behind him.
const SHEATHE = pose({
  hip: [0, -1.05, 0], hipRot: [0.12, 0, 0], chest: [0.3, 0.25, 0], head: [0.35, 0],
  handL: [0.35, -0.55, 0.7], handR: [-0.7, -0.3, -0.55], elbowL: 0.4, elbowR: 0.8,
  footL: [0.4, 0, -0.7, 0.55], footR: [-0.4, 0, 0.6, 0], plant: 0,
});

function cyclone(out, s, f) {
  copyPose(out, SPIN);
  const spun = SUPERS.cyclone.time - f.super.time;
  out[AT.spin + 1] = spun * TURN * 4.5;
  out[AT.hip + 1] += Math.sin(spun * 20) * 0.08;
  out[AT.jetL] = 1;
  out[AT.jetR] = 1;
  s.free = true;
  return 200;
}

function cuts(out, s, f) {
  const { wind, hits, step } = f.super;
  if (wind > 0) {
    mixPose(out, GUARD, DRAW, smooth(clamp01((1 - wind / ULTIMATES.wind) * 1.6)));
    out[AT.hip] += Math.sin(s.now * 70) * 0.025;
    return 60;
  }
  const all = hits.length * ULTIMATES.cuts.rounds;
  copyPose(out, step > all || !all ? SHEATHE : SLASH);
  if (step <= all && step % 2) out[AT.handR + 1] += 0.8;
  return step > all ? 26 : 200;
}

export const SUPER_POSES = { cyclone, cuts };
