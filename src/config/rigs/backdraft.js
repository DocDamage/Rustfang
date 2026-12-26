import { arm, makeRig } from './make-rig.js';

export const RIG_BACKDRAFT = makeRig({
  hipHeight: 2.16, hipJoint: [0.45, -0.05, 0], waist: 0.36, chestRise: 0.88, neck: [0, 0.77, 0.12],
  thigh: 1.02, calf: 1.12, ankle: 0.28, centre: 2.16, handFloor: 0.42,
  arms: { L: arm([1.01, 0.36, 0], 0.92, 1.02), R: arm([-1.01, 0.36, 0], 0.92, 1.02) },
  stance: [{ x: 0.69, z: 0.38, yaw: 0.11 }, { x: -0.69, z: -0.38, yaw: -0.39 }],
  runWidth: 0.46, strideSlow: 2.45, strideFast: 5.81, stepLift: 0.49, carLean: 0.61,
  flip: { tip: -0.33, hop: 0.44, bulge: 0.63, lift: 0.51 },
});
