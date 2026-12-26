import { arm, makeRig } from './make-rig.js';

export const RIG_EARTHMOVER = makeRig({
  hipHeight: 2.24, hipJoint: [0.49, -0.05, 0], waist: 0.39, chestRise: 0.86, neck: [0, 0.76, 0.12],
  thigh: 1.11, calf: 1.1, ankle: 0.28, centre: 2.24, handFloor: 0.42,
  arms: { L: arm([1.09, 0.36, 0], 0.96, 1.06), R: arm([-1.09, 0.36, 0], 0.96, 1.06) },
  stance: [{ x: 0.78, z: 0.38, yaw: 0.11 }, { x: -0.78, z: -0.38, yaw: -0.39 }],
  runWidth: 0.51, strideSlow: 1.95, strideFast: 4.91, stepLift: 0.39, carLean: 0.42,
  flip: { tip: 0.18, hop: 0.44, bulge: 0.63, lift: 0.51 },
});
