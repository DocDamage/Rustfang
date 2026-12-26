// Falling Star, and Extinction Protocol as delivered by hand.
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './guard.js';

const { fallingstar: star } = SUPERS;
const own = (fields) => reaching(fields, GUARD);

const CLIMBING = own({ hip: [0, 0.1, 0], hipRot: [-0.1, 0, 0], chest: [-0.15, 0, 0], head: [-0.4, 0],
  left: [1.2, 2.5, -0.5], right: [-0.35, 5.5, 0.3], jetL: 1.8, jetR: 1.8, footL: [0.14, 0.2, -0.1, 1.2],
  footR: [-0.16, 0.05, -0.2, 1.2], plant: 0 });
// The top of it: wings open, spear up, and as long as he dares.
const APEX = own({ hip: [0, 0.2, 0], hipRot: [-0.25, 0, 0], chest: [-0.3, 0, 0], head: [0.7, 0],
  left: [2.0, 4.7, -0.3], right: [-1.6, 5.1, -0.2], jetL: 0.7, jetR: 0.7, footL: [0.2, 1.1, 0.4, 0.7],
  footR: [-0.14, 0.1, -0.2, 1.2], plant: 0 });
const STOOP = own({ hip: [0, 0.2, 0.1], hipRot: [0.7, 0, 0], chest: [0.25, 0, 0], head: [-0.1, 0],
  left: [0.4, 1.9, 1.5], right: [-0.4, 1.9, 1.5], jetL: 2.4, jetR: 2.4, footL: [0.16, 1.5, -1.3, 1.4],
  footR: [-0.16, 1.3, -1.5, 1.4], plant: 0, spin: [0.9, 0, 0] });
// Stuck in the road up to the collar. He pulls, and it will not come.
const STUCK = own({ hip: [0, -0.85, 0.3], hipRot: [0.6, 0, 0], chest: [0.35, 0, 0], head: [-0.3, 0],
  left: [0.15, 1.7, 1.6], right: [-0.2, 1.5, 1.7], footL: [0.45, 0, 0.7, 0], footR: [-0.45, 0, -0.5, 0.2], plant: 0 });

// Both hands, both feet, and the spear levelled at everything in front of him.
const LEVEL = own({ hip: [0, -0.35, -0.15], hipRot: [0.12, -0.45, 0], chest: [0.12, -0.25, 0], head: [-0.05, 0.65],
  left: [0.3, 2.9, 1.8], right: [-0.45, 2.8, 1.5], elbowL: 0.7, elbowR: 0.9, jetL: 1, jetR: 1,
  footL: [0.4, 0, 0.9, 0], footR: [-0.45, 0, -0.9, 0.1], plant: 0 });
const GATHER = own({ hip: [0, 0.1, -0.1], hipRot: [-0.1, -0.2, 0], chest: [-0.2, -0.1, 0], head: [-0.2, 0.3],
  left: [0.3, 5.3, 0.2], right: [-0.3, 5.3, 0.1], footL: [0.2, 1.0, 0.45, 0.5], footR: [-0.12, 0, -0.05, 0],
  plant: 0 });

function fallingStar(out, s, f) {
  const { step, time, missed } = f.super;
  if (step === 0) {
    mixPose(out, ATTACKS.groundSlam.hit, CLIMBING, smooth(clamp01((star.rise - time) * 7)));
    out[AT.spin + 1] = clamp01(1 - time / star.rise) * Math.PI * 2;
    return 50;
  }
  if (step === 1) return copyPose(out, APEX) && 34;
  if (step === 2) return copyPose(out, STOOP) && 70;
  if (!missed) return copyPose(out, STUCK) && 90;
  copyPose(out, STUCK);
  const tug = Math.max(0, Math.sin(s.now * 13));
  out[AT.hip + 2] -= tug * 0.3;
  out[AT.chest] -= tug * 0.25;
  return 60;
}

function judgement(out, s, f) {
  const { wind } = f.super;
  if (wind > 0) {
    const k = 1 - wind / ULTIMATES.wind;
    if (k < 0.55) mixPose(out, GUARD, GATHER, smooth(k / 0.55));
    else mixPose(out, GATHER, LEVEL, ((k - 0.55) / 0.45) ** 2);
    return 70;
  }
  copyPose(out, LEVEL);
  out[AT.hip + 2] -= 0.08 + Math.sin(s.now * 71) * 0.02; // it pushes back
  out[AT.chest] += Math.sin(s.now * 83) * 0.02;
  return 90;
}

export const SUPER_POSES = { fallingstar: fallingStar, judgement };
