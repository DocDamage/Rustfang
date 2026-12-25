// Carousel and Wrecking Ball: both feet planted, everything else leaning back against what is on the end of the arm.
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose, pose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD } from './guard.js';

const REACH = pose({
  hip: [0, -0.4, 0.6], hipRot: [0.4, 0.1, 0], chest: [0.3, 0.3, 0], head: [-0.4, 0], handR: [-0.7, 0.3, 2.9],
  handL: [0.6, 0.3, 1.4], footL: [0.5, 0.25, 0.7, 0], footR: [-0.5, 0.4, -1.0, 0.9], plant: 0,
}, GUARD);

const SWUNG = pose({
  hip: [0, -0.5, -0.5], hipRot: [-0.42, 0, 0], chest: [-0.2, 0, 0], head: [0.1, 0], handR: [-0.35, 0.3, 2.9],
  handL: [0.3, 0.2, 1.6], elbowL: 0.1, elbowR: 0, footL: [0.5, 0, 0.75, 0], footR: [-0.5, 0, 0.55, 0], plant: 0,
}, GUARD);

function whirl(out, s, f) {
  const { step, time } = f.super;
  if (step === 0) {
    copyPose(out, REACH);
    return 40;
  }
  if (step === 2) return 12;
  copyPose(out, SWUNG);
  const k = 1 - time / SUPERS.whirl.time;
  out[AT.hipRot + 2] = Math.sin(k * 40) * 0.08;
  const stamp = Math.sin(k * 60);
  out[AT.footL + 1] = Math.max(0, stamp) * 0.3;
  out[AT.footR + 1] = Math.max(0, -stamp) * 0.3;
  return 60;
}

// The lump goes round behind him: the cable comes over his shoulder.
const HAULED = pose({
  hip: [0, -0.55, 0.45], hipRot: [0.45, 0, 0], chest: [0.35, -0.1, 0.1], head: [-0.6, 0], handR: [-1.0, 1.6, -1.7],
  handL: [0.5, 0.9, 0.7], elbowR: 0.4, footL: [0.55, 0, 0.8, 0], footR: [-0.55, 0.06, -0.8, 0.5], plant: 0,
}, GUARD);

function wrecking(out, s, f) {
  const { wind, time } = f.super;
  if (wind > 0) {
    // Hook in, and pull until the building thinks better of it.
    const k = 1 - wind / ULTIMATES.wind;
    mixPose(out, ATTACKS.straight.wind, HAULED, smooth(clamp01(k * 1.6)));
    out[AT.chest + 1] += Math.sin(k * 30) * 0.1;
    return 60;
  }
  copyPose(out, HAULED);
  const stamp = Math.sin(time * 26);
  out[AT.footL + 1] = Math.max(0, stamp) * 0.35;
  out[AT.footR + 1] = Math.max(0, -stamp) * 0.35;
  return 60;
}

export const SUPER_POSES = { whirl, wrecking };
