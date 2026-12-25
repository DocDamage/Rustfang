// A Thousand and One: the draw, the blur, and the bow. No Brakes: a slide, a line, a slide.
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './guard.js';

const { thousandone: cuts } = SUPERS;
const { skidchain: chain } = ULTIMATES;
const DONE = 99; // as in supers/thousandone.js

// Low, blades crossed at one hip, counting.
const DRAW = reaching({ hip: [0, -0.8, -0.25], hipRot: [0.3, -0.9, 0], chest: [0.25, -0.35, 0], head: [-0.2, 1.2],
  left: [-0.5, 1.7, 0.4], right: [-0.8, 1.5, -0.5], footL: [0.3, 0, 0.9, 0], footR: [-0.35, 0, -0.8, 0.4], plant: 0 },
GUARD);
// Back turned, blades out to both sides: thank you, thank you.
const BOW = reaching({ hip: [0, -0.35, 0], hipRot: [0.35, 0.8, 0], chest: [0.4, 0.3, 0], head: [0.2, 0],
  left: [1.7, 2.1, -0.5], right: [-1.7, 2.1, -0.4], footL: [0.15, 0, 0.6, 0], footR: [-0.2, 0, -0.5, 0.3], plant: 0 },
GUARD);
const MISSED = reaching({ hip: [0, -0.6, 0.6], hipRot: [0.6, 0.3, 0.1], chest: [0.4, 0.3, 0.1], head: [0.2, 0.4],
  left: [1.5, 2.3, 0.9], right: [-1.4, 2.6, 1.0], footL: [0.2, 0, 0.7, 0], footR: [-0.3, 0.5, -0.9, 0.9], plant: 0 },
GUARD);
const SLIDE = reaching({ hip: [0, -1.0, -0.2], hipRot: [0.1, -1.1, -0.15], chest: [0.2, -0.2, 0], head: [-0.2, 1.1],
  left: [0.9, 2.0, 1.2], right: [-1.0, 0.7, -0.7], footL: [0.3, 0, 1.2, -0.2], footR: [-0.3, 0, -0.5, 0.1], plant: 0 },
GUARD);
const PAST = reaching({ hip: [0, -0.8, 0.5], hipRot: [0.75, 0, 0], chest: [-0.05, 0, 0], head: [-0.6, 0],
  left: [1.8, 2.3, 0.6], right: [-1.8, 2.3, 0.6], jetL: 1.6, jetR: 1.6, footL: [0.2, 0.1, 1.0, 0],
  footR: [-0.2, 0.4, -1.4, 1.0], plant: 0 }, GUARD);

const FLURRY = ['jab', 'cross', 'hook', 'straight', 'crosscut'].map((id) => ATTACKS[id]);

function thousand(out, s, f) {
  const { step, time, missed } = f.super;
  if (step === -2) {
    mixPose(out, GUARD, DRAW, smooth(clamp01((1 - time / cuts.wind) * 1.8)));
    out[AT.hip] += Math.sin(s.now * 80) * 0.02;
    return 60;
  }
  if (step === -1) return copyPose(out, PAST) && 90;
  if (step === DONE) {
    copyPose(out, missed ? MISSED : BOW);
    if (missed) out[AT.handL + 1] += Math.sin(s.now * 17) * 0.25;
    return missed ? 22 : 40;
  }
  if (step >= cuts.cuts) { // everything he has, a hand's breadth away, and not yet
    mixPose(out, ATTACKS.crosscut.wind, ATTACKS.haymaker.hit, smooth(clamp01(1 - time / 0.05)));
    return 80;
  }
  const u = clamp01(1 - time / cuts.beat);
  const set = FLURRY[step % FLURRY.length];
  mixPose(out, set.wind, set.follow, u);
  out[AT.hip] += Math.sin(step * 2.4) * 0.25;
  return 240;
}

function noBrakes(out, s, f) {
  const { step, stuck, time, wind } = f.super;
  if (wind > 0) {
    mixPose(out, GUARD, SLIDE, smooth(clamp01((1 - wind / ULTIMATES.wind) * 1.5)));
    out[AT.hip] += Math.sin(s.now * 70) * 0.025;
    out[AT.jetL] = 1.2;
    out[AT.jetR] = 1.2;
    return 60;
  }
  if (!stuck) {
    copyPose(out, SLIDE);
    if (step % 2) out[AT.hipRot + 1] += 0.5;
    return 50;
  }
  mixPose(out, PAST, ATTACKS[step % 2 ? 'cross' : 'straight'].follow, clamp01((1 - time / chain.dash) * 1.4 - 0.5));
  return 120;
}

export const SUPER_POSES = { thousandone: thousand, skidchain: noBrakes };
