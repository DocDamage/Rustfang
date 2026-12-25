// Vortex and Big Swallow: feet dug in, back arched, face open wide enough to see last week.
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose, pose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD } from './guard.js';

const INHALE = pose({
  hip: [0, -0.5, -0.2], hipRot: [0.35, 0, 0], chest: [0.1, 0, 0], head: [-0.4, 0], handL: [1.95, 0.3, 0.7],
  handR: [-1.95, 0.3, 0.7], elbowL: 0.4, elbowR: 0.4, footL: [1.0, 0, 0.85, 0], footR: [-1.0, 0, 0.55, 0], plant: 0,
}, GUARD);

const UNHINGED = pose({
  hip: [0, -0.7, -0.3], hipRot: [0.1, 0, 0], chest: [-0.15, 0, 0], head: [-0.35, 0], handL: [1.7, -0.9, 1.0],
  handR: [-1.7, -0.9, 1.0], elbowL: 1.1, elbowR: 1.1,
}, INHALE);

const SHUT = pose({ hip: [0, -0.3, 0.5], hipRot: [0.5, 0, 0], chest: [0.5, 0, 0], head: [-0.2, 0],
  handL: [0.5, 0.2, 1.8], handR: [-0.5, 0.2, 1.8] }, INHALE);

const SPIT = pose({ hip: [0, -0.35, 0.9], hipRot: [0.65, 0, 0], chest: [0.2, 0, 0], head: [-0.75, 0],
  handL: [1.7, 0.5, -0.9], handR: [-1.7, 0.5, -0.9] }, INHALE);

function shake(out, now, amount) {
  out[AT.hip] += Math.sin(now * 70) * 0.05 * amount;
  out[AT.chest + 2] += Math.sin(now * 53) * 0.08 * amount;
  out[AT.handL + 1] += Math.sin(now * 61) * 0.1 * amount;
  out[AT.handR + 1] += Math.sin(now * 61 + 2) * 0.1 * amount;
}

function vortex(out, s, f) {
  const { step, time } = f.super;
  if (step === 1) {
    copyPose(out, SHUT);
    return 60;
  }
  copyPose(out, INHALE);
  shake(out, s.now, 1.4 - time / SUPERS.vortex.time);
  return 24;
}

function swallow(out, s, f) {
  const { wind, step, time } = f.super;
  if (wind > 0) {
    mixPose(out, GUARD, UNHINGED, smooth(1 - wind / ULTIMATES.wind));
    return 40;
  }
  if (step === 1) {
    // Bends with it on the way out, then sits back and looks pleased.
    const k = 1 - time / ULTIMATES.swallow.out;
    mixPose(out, SPIT, ATTACKS.groundSlam.follow, smooth(k) * 0.4);
    return 50;
  }
  copyPose(out, UNHINGED);
  out[AT.hip + 1] += f.super.hits.length * 0.12; // full
  shake(out, s.now, 1.8);
  return 40;
}

export const SUPER_POSES = { vortex, swallow };
