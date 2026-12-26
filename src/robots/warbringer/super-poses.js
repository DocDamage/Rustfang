// Total Suppression: gun, gun, and then he stands still while his shoulders empty themselves. Operation Zero: legs
// apart, gun level, both guns going, and turning like a gate.
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { clamp01, smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './guard.js';

const { suppression } = SUPERS;
const { firingline } = ULTIMATES;

const WIDE = { footL: [1.0, 0, 0.45, 0], footR: [-1.0, 0, -0.5, 0], plant: 0 };
// Bent forward so that the pods look over his head.
const VOLLEY = reaching({ hip: [0, -0.5, -0.1], hipRot: [0.3, 0, 0], chest: [0.2, 0, 0], head: [-0.45, 0],
  left: [1.3, 1.5, 1.3], right: [-1.35, 1.5, 0.9], ...WIDE }, GUARD);
const DUG_IN = reaching({ hip: [0, -0.62, -0.2], hipRot: [0.16, 0, 0], chest: [0.12, 0, 0], head: [-0.12, 0],
  left: [0.75, 2.1, 1.9], right: [-0.8, 2.0, 1.5], ...WIDE }, GUARD);

function suppress(out, s, f) {
  const { step, time, wind } = f.super;
  if (wind > 0) return copyPose(out, ATTACKS.artillery_fist.wind) && 40;
  if (step < suppression.strikes) {
    const k = 1 - time / suppression.strikeGap;
    const { wind: back, hit, follow } = step % 2 ? ATTACKS.haymaker : ATTACKS.artillery_fist;
    if (k < 0.55) mixPose(out, step ? ATTACKS.artillery_fist.follow : back, back, smooth(k / 0.55));
    else mixPose(out, back, k > 0.95 ? follow : hit, ((k - 0.55) / 0.45) ** 2);
    return 100;
  }
  copyPose(out, VOLLEY);
  const jolt = Math.max(0, Math.sin(s.now * 46)) * (step < suppression.strikes + suppression.rockets ? 1 : 0);
  out[AT.hip + 1] -= jolt * 0.06;
  out[AT.chest] += jolt * 0.05;
  return 45;
}

function line(out, s, f) {
  const { wind, time } = f.super;
  if (wind > 0) {
    mixPose(out, GUARD, DUG_IN, smooth(clamp01((1 - wind / ULTIMATES.wind) * 1.6)));
    return 60;
  }
  copyPose(out, DUG_IN);
  const shake = Math.sin(s.now * 90);
  const kick = Math.max(0, 1 - ((firingline.time - time) % (firingline.beat * firingline.shell)) * 6);
  out[AT.handL + 2] -= Math.max(0, shake) * 0.12;
  out[AT.handR + 2] -= kick * 0.5;
  out[AT.chest] -= kick * 0.1;
  out[AT.chest + 1] += shake * 0.015 - kick * 0.12;
  return 90;
}

export const SUPER_POSES = { suppression: suppress, firingline: line };
