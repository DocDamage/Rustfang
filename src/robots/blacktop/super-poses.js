// Eight Count: an open hand, and then the arithmetic. Last Lap: the same open hand, three times over.
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './guard.js';

const { eightcount } = SUPERS;
const { lastcount } = ULTIMATES;
const { jab, cross, hook, uppercut, low_blow: low, engine_block: block, counterpunch: counter,
  double_barrel: barrels } = ATTACKS;

// Both hands down, chin out. It is an offer.
const OFFER = reaching({ hip: [0, -0.12, 0], hipRot: [-0.02, -0.25, 0], chest: [-0.05, -0.1, 0], head: [-0.14, 0.3],
  left: [0.85, 2.3, 0.5], right: [-0.75, 2.6, 1.05], elbowL: 0.4, elbowR: 0.2 }, GUARD);
const TURNED = reaching({ hip: [0, -0.35, -0.15], hipRot: [0.05, -0.6, 0], chest: [0.05, -0.4, 0], head: [0, 0.8],
  left: [0.1, 3.7, 1.2], right: [-0.7, 2.5, -0.3], elbowL: 1.3 }, GUARD);
// Nobody took it.
const SHRUG = reaching({ hip: [0, -0.1, 0], hipRot: [0, 0.1, 0], chest: [0.02, 0.1, 0], head: [0.2, -0.5],
  left: [0.95, 2.6, 0.6], right: [-0.95, 2.6, 0.6], elbowL: 0.2, elbowR: 0.2 }, GUARD);
const COUNTS = [jab, cross, hook, low, jab, cross, uppercut, barrels];

/** One finger at a time would take too long, so he counts on the other fellow. */
function eightCount(out, s, f) {
  const { step, time } = f.super;
  if (step === 0) {
    mixPose(out, GUARD, OFFER, smooth(clamp01((eightcount.wait - time) * 7)));
    out[AT.handR + 1] += Math.max(0, Math.sin(s.now * 11)) * 0.12; // come on, then
    return 60;
  }
  if (step < 0) return copyPose(out, SHRUG) && 14;
  if (step > eightcount.count) return copyPose(out, barrels.follow) && 40;
  const blow = COUNTS[step - 1];
  const k = clamp01(1 - time / eightcount.beat);
  if (step === 1 && time > eightcount.beat) return copyPose(out, TURNED) && 90;
  mixPose(out, blow.wind, blow.hit, smooth(k));
  return 95;
}

const ANSWERS = [counter, block, barrels];

function lastCount(out, s, f) {
  const { wind, step, time, stuck } = f.super;
  if (wind > 0) return mixPose(out, GUARD, OFFER, smooth(clamp01((ULTIMATES.wind - wind) * 4))) && 50;
  if (!stuck) {
    copyPose(out, OFFER);
    out[AT.handR + 1] += Math.max(0, Math.sin(s.now * 11)) * 0.12;
    return 50;
  }
  const blow = stuck > 1 ? ANSWERS[Math.min(2, step)] : jab;
  const k = 1 - time / lastcount.answer;
  if (k < 0.3) mixPose(out, TURNED, blow.wind, smooth(k / 0.3));
  else if (k < 0.55) mixPose(out, blow.wind, blow.hit, smooth((k - 0.3) / 0.25));
  else mixPose(out, blow.hit, blow.follow, smooth(clamp01((k - 0.55) / 0.2)));
  return 95;
}

export const SUPER_POSES = { eightcount: eightCount, lastcount: lastCount };
