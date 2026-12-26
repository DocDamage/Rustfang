// As wide as he is tall: a hunch with two tyres in it, two more on the shoulders, and short legs to carry them.
import { arm, makeRig } from './make-rig.js';

export const RIG_TOMBHAUL = makeRig({
  hipHeight: 1.86, hipJoint: [0.6, -0.08, 0], waist: 0.38, chestRise: 0.92, neck: [0, 0.5, 0.66],
  thigh: 0.92, calf: 0.9, ankle: 0.3, centre: 2.0, hunch: [0.16, 0.24], handFloor: 0.5,
  arms: { L: arm([1.3, 0.24, 0.02], 1.02, 1.06), R: arm([-1.3, 0.24, 0.02], 1.02, 1.06) },
  stance: [{ x: 0.86, z: 0.26, yaw: 0.35 }, { x: -0.86, z: -0.3, yaw: -0.45 }],
  runWidth: 0.68, strideSlow: 2.4, strideFast: 5.4, stepLift: 0.5, landDip: 0.05,
  flip: { tip: -0.3, bulge: 0.55, lift: 0.5, hop: 0.45 },
});
