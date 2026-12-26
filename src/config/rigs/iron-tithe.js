import { arm, makeRig } from './make-rig.js';

export const RIG = makeRig({
  hipHeight: 2.15, hipJoint: [0.46, -0.04, 0], waist: 0.4, chestRise: 0.92, neck: [0, 0.78, 0.12],
  thigh: 0.98, calf: 1.02, ankle: 0.3, handFloor: 0.6,
  arms: { L: arm([1.08, 0.37, 0], 1.02, 1.08), R: arm([-1.08, 0.37, 0], 1.02, 1.08) },
  stance: [{ x: 0.72, z: 0.46, yaw: 0.18 }, { x: -0.76, z: -0.4, yaw: -0.36 }],
  runWidth: 0.5, strideSlow: 2.1, strideFast: 5.8, stepLift: 0.43, carLean: 0.3, landDip: 0.052,
  flip: { tip: 0.33, hop: 0.32, split: 0.45, bulge: 0.6, lift: 0.35 },
});
