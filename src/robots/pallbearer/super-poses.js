// The Reaping, and the long bow before a Mass Grave.
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose, pose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD } from './guard.js';

const { reaping } = SUPERS;
const TURN = Math.PI * 2;

const DRAWN = pose({
  hip: [0, -0.55, 0], hipRot: [0.3, -0.8, 0], chest: [0.3, -1.1, 0], head: [-0.1, 0.9], handR: [-1.9, 0.35, -1.0],
  handL: [-0.6, 0.1, 0.9], footL: [0.28, 0.35, 0.3, 0.7], footR: [-0.28, 0.45, -0.7, 1.0], plant: 0,
}, GUARD);

const REAPED = pose({
  hip: [0, -0.75, 0.2], hipRot: [0.16, 0.5, 0], chest: [0.5, 1.0, 0], head: [0.1, -0.3], handR: [1.2, 0.0, 1.2],
  handL: [1.7, 0.3, -0.2], footL: [0.6, 0, 0.9, 0], footR: [-0.5, 0.04, -0.9, 0.4], plant: 0,
}, GUARD);

function reap(out, s, f) {
  const { step, time } = f.super;
  if (step === 0) {
    const k = clamp01(1 - (time - reaping.time) / reaping.wind);
    mixPose(out, GUARD, DRAWN, smooth(Math.min(1, k * 2.4)));
    return 60;
  }
  const k = clamp01((1 - time / reaping.time) * 3.4);
  mixPose(out, DRAWN, REAPED, k);
  out[AT.spin + 1] = TURN * smooth(k);
  s.free = true;
  return 160;
}

// Both arms spread, palms up, as if asking everyone to rise.
const RISE_UP = pose({
  hip: [0, 0.1, 0], hipRot: [-0.08, 0, 0], chest: [-0.2, 0, 0], head: [-0.35, 0], handL: [1.7, 0.75, 0.5],
  handR: [-1.6, 0.8, 0.5], elbowL: 0.2, elbowR: -0.3,
}, GUARD);

// Then one arm lifted, and brought down like somebody dropping a flag.
const LIFTED = pose({ handR: [-0.7, 2.05, 0.3], handL: [1.1, -0.3, 1.0], chest: [-0.1, 0.1, 0], head: [0.1, 0] },
  RISE_UP);

function grave(out, s, f) {
  const { wind, time, step } = f.super;
  if (wind > 0) {
    mixPose(out, GUARD, RISE_UP, smooth(clamp01((1 - wind / ULTIMATES.wind) * 1.5)));
    return 40;
  }
  const left = step ? time : ULTIMATES.grave.hold;
  if (left > 0.1) mixPose(out, RISE_UP, LIFTED, smooth(clamp01((ULTIMATES.grave.hold - left) * 2.4)));
  else copyPose(out, ATTACKS.lastRites.hit);
  out[AT.handL + 1] += Math.sin(s.now * 21) * 0.04;
  return left > 0.1 ? 40 : 160;
}

export const SUPER_POSES = { reaping: reap, grave };
