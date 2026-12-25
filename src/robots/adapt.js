// Refits poses written for Hellblock to a robot with other proportions, keeping fists on target and feet on the floor.
import { RIG } from '../config/rig.js';
import { AT, createPose } from './pose.js';

const ARM = RIG.upperArm + RIG.foreArm;
const LEG = RIG.thigh + RIG.calf;

export const armScale = (rig) => (rig.arms.L.upper + rig.arms.L.fore) / ARM;
export const legScale = (rig) => (rig.thigh + rig.calf) / LEG;

function refitHand(out, source, at, side, arm, bow) {
  const k = (arm.upper + arm.fore) / ARM;
  const sin = Math.sin(bow);
  const cos = Math.cos(bow);
  const x = source[at] - RIG.shoulder[0] * side;
  const y = source[at + 1] - RIG.shoulder[1];
  const z = source[at + 2] - RIG.shoulder[2];
  out[at] = arm.shoulder[0] + x * k;
  // A bowed chest tips its own space forward, so the hand is turned back by the same amount.
  out[at + 1] = arm.shoulder[1] + (y * cos + z * sin) * k;
  out[at + 2] = arm.shoulder[2] + (z * cos - y * sin) * k;
}

/** Writes `source` into `out`, reshaped for `rig`. */
export function adaptPose(source, rig, out = createPose()) {
  const legs = legScale(rig);
  const wide = rig.hipJoint[0] / RIG.hipJoint[0];
  const [hips, waist] = rig.hunch;
  out.set(source);
  for (let i = 0; i < 3; i++) out[AT.hip + i] = source[AT.hip + i] * legs;
  out[AT.hipRot] += hips;
  out[AT.chest] += waist;
  refitHand(out, source, AT.handL, 1, rig.arms.L, hips + waist);
  refitHand(out, source, AT.handR, -1, rig.arms.R, hips + waist);
  for (const at of [AT.footL, AT.footR]) {
    out[at] = source[at] * wide;
    out[at + 1] = source[at + 1] * legs;
    out[at + 2] = source[at + 2] * legs;
  }
  return out;
}

/** Refits every pose in a set, leaving flags such as `through` alone. */
export const adaptSet = (set, rig) => Object.fromEntries(Object.entries(set).map(([name, value]) => (
  [name, value instanceof Float32Array ? adaptPose(value, rig)
    : typeof value === 'object' ? adaptSet(value, rig) : value]
)));
