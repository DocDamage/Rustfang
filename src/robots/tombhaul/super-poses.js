// Six Feet Under: arms out like a crane, up with whoever was in them, and down. World Crusher: on all fours, as a
// thing with four tyres ought to be.
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './guard.js';

const { sixfeet } = SUPERS;
const { crawl } = ULTIMATES;

const OPEN = reaching({ hip: [0, -0.4, -0.3], hipRot: [0.25, 0, 0], chest: [0.05, 0, 0], head: [-0.2, 0],
  left: [2.6, 2.4, 0.9], right: [-2.6, 2.4, 0.9] }, GUARD);
const HUG = reaching({ hip: [0, -0.4, 0.6], hipRot: [0.5, 0, 0], chest: [0.3, 0, 0], head: [-0.4, 0],
  left: [0.5, 1.6, 2.7], right: [-0.5, 1.6, 2.7] }, GUARD);
// Nothing in them. He goes on over his own arms, and this is the moment to hit him.
const EMPTY = reaching({ hip: [0, -0.75, 0.9], hipRot: [0.85, 0.2, 0], chest: [0.5, 0.2, 0.1], head: [0.1, 0.2],
  left: [0.9, 0.6, 2.5], right: [-0.4, 0.6, 2.6], footL: [0.8, 0, 0.4, 0], footR: [-0.8, 0.4, -0.9, 0.9], plant: 0 });
const FOURS = reaching({ hip: [0, -0.62, -0.5], hipRot: [0.85, 0, 0], chest: [0.34, 0, 0], head: [-0.95, 0],
  left: [1.35, 0.55, 1.9], right: [-1.35, 0.55, 1.9], elbowL: 0.7, elbowR: 0.7,
  footL: [0.95, 0, -1.0, 0.2], footR: [-0.95, 0, -1.0, 0.2], plant: 0 });

function sixFeet(out, s, f) {
  const { step, time } = f.super;
  if (step === 0) {
    mixPose(out, GUARD, OPEN, smooth(clamp01((sixfeet.wind - time) / (sixfeet.wind * 0.6))));
    return 50;
  }
  if (step === 1) return copyPose(out, HUG) && 90;
  if (step === 2) {
    mixPose(out, HUG, ATTACKS.roadkill.hit, smooth(clamp01((1 - time / sixfeet.lift) * 1.5)));
    out[AT.hip] += Math.sin(s.now * 50) * 0.03;
    return 60;
  }
  if (step === 3) return copyPose(out, ATTACKS.roadkill.follow) && 90;
  copyPose(out, EMPTY);
  out[AT.handL + 1] += Math.sin(s.now * 15) * 0.2;
  return 22;
}

/** Forelegs together, hind legs together, and the road coming up in between. */
function gallop(out, s, f) {
  const { wind, step, time } = f.super;
  if (wind > 0) {
    const k = 1 - wind / ULTIMATES.wind;
    if (k < 0.5) mixPose(out, GUARD, ATTACKS.coffin_crusher.wind, smooth(k * 2));
    else mixPose(out, ATTACKS.coffin_crusher.wind, FOURS, smooth(k * 2 - 1));
    return 50;
  }
  copyPose(out, FOURS);
  const u = 1 - time / crawl.beat;
  const up = Math.sin(clamp01(u) * Math.PI);
  const side = step % 2 ? 1 : -1;
  out[AT.hip + 1] += up * 0.7;
  out[AT.hipRot] -= up * 0.35 - 0.1;
  out[AT.hipRot + 2] = side * up * 0.1;
  for (const [hand, foot, own] of [[AT.handL, AT.footL, 1], [AT.handR, AT.footR, -1]]) {
    out[hand + 1] += up * (own === side ? 1.5 : 1.0);
    out[hand + 2] += up * 0.6;
    out[foot + 1] = up * 0.55;
    out[foot + 2] += up * 0.7;
  }
  return 70;
}

export const SUPER_POSES = { sixfeet: sixFeet, crawl: gallop };
