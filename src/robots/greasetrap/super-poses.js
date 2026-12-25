// Grease Fire: arms out of the way, belly forward, door open. Blue Plate Special: a squat, a leap, and a long way down.
import { ULTIMATES } from '../../config/ultimates.js';
import { smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './reaching.js';

const BLAZE = reaching({
  hip: [0, -0.05, 0.1], hipRot: [-0.22, 0, 0], chest: [-0.12, 0, 0], head: [0.15, 0], left: [2.7, 1.9, -0.3],
  right: [-2.7, 1.9, -0.3], elbowL: 0.6, elbowR: 0.6,
}, GUARD);

const SQUAT = reaching({
  hip: [0, -0.75, -0.3], hipRot: [0.5, 0, 0], chest: [0.4, 0, 0], head: [-0.7, 0], left: [1.5, 0.6, 1.0],
  right: [-1.5, 0.6, 1.0], elbowL: 0.9, elbowR: 0.9,
}, GUARD);

const UP = reaching({
  hip: [0, 0.2, 0], hipRot: [0, 0, 0], chest: [-0.05, 0, 0], head: [-0.6, 0], left: [0.9, 5.2, 0.6],
  right: [-0.9, 5.2, 0.6], footL: [0.5, -0.1, -0.5, 1.2], footR: [-0.5, -0.1, -0.6, 1.2], plant: 0, jetL: 1, jetR: 1,
}, GUARD);

function greasefire(out, s) {
  copyPose(out, BLAZE);
  out[AT.chest + 1] = Math.sin(s.now * 9) * 0.16;
  out[AT.hip + 2] += Math.sin(s.now * 46) * 0.05;
  return 26;
}

function special(out, s, f) {
  const { wind, step } = f.super;
  if (wind > 0) {
    const k = 1 - wind / ULTIMATES.wind;
    mixPose(out, GUARD, SQUAT, smooth(k));
    out[AT.hip] += Math.sin(k * 60) * 0.05 * k;
    return 40;
  }
  if (step === 0) return copyPose(out, UP) && 50;
  if (step < 3) return copyPose(out, ATTACKS.fallingSlam.hit) && 80;
  return copyPose(out, ATTACKS.groundSlam.follow) && 60;
}

export const SUPER_POSES = { greasefire, special };
