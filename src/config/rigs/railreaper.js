import { arm, makeRig } from './make-rig.js';

export const RIG = makeRig({
  hipHeight: 2.35, hipJoint: [0.36, -0.05, 0], waist: 0.36, chestRise: 0.85, neck: [0, 0.72, 0.08],
  thigh: 1.05, calf: 1.11, ankle: 0.34, centre: 2.43,
  arms: { L: arm([0.88, 0.36, 0], 0.94, 1.04), R: arm([-0.88, 0.36, 0], 0.94, 1.04) },
  stance: [{ x: 0.74, z: 0.64, yaw: 0.18 }, { x: -0.8, z: -0.66, yaw: -0.56 }],
  runWidth: 0.43, strideSlow: 3.2, strideFast: 7.5, stepLift: 0.31, carLean: 0.54,
  flip: { tip: -0.68, hop: 0.51, bulge: 0.63, lift: 0.7 },
});
