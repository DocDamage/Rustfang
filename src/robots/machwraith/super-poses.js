import { clamp01 } from '../../core/maths.js';
import { AT, copyPose, mixPose } from '../pose.js';

export const SUPER_POSES = {
  twin_turbine(out, s, f, { attacks }) {
    const a = f.super;
    const punch = a.step >= 4 ? attacks.uppercut : a.step % 2 ? attacks.cross : attacks.jet_fist;
    mixPose(out, punch.wind, punch.hit, clamp01(1 - a.time * 5));
    out[AT.jetL] = out[AT.jetR] = 1.5;
    return 70;
  },
  redline_dive(out, s, f, { attacks, base }) {
    const a = f.super;
    if (a.wind > 0) copyPose(out, base.CROUCH);
    else if (a.step === 0) copyPose(out, base.RISE);
    else if (a.step === 1) {
      copyPose(out, base.HOVER);
      out[AT.chest + 1] += Math.sin(s.now * 16) * 0.6;
      out[AT.handL + 2] += Math.cos(s.now * 16) * 0.6;
    } else if (a.step === 2) copyPose(out, attacks.groundSlam.hit);
    else copyPose(out, base.HARD_LANDING);
    out[AT.jetL] = out[AT.jetR] = 2;
    return 45;
  },
};
