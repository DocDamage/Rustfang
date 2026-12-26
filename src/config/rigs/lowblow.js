import { arm, makeRig } from './make-rig.js';

export const RIG = makeRig({
  hipHeight: 2.08, hipJoint: [0.35, -0.05, 0], waist: 0.34, chestRise: 0.78, neck: [0, 0.67, 0.1],
  thigh: 1.02, calf: 1.04, ankle: 0.23, centre: 1.98,
  arms: { L: arm([0.81, 0.39, 0], 0.87, 0.91), R: arm([-0.81, 0.39, 0], 0.87, 0.91) },
  stance: [{ x: 0.68, z: 0.61, yaw: 0.1 }, { x: -0.68, z: -0.56, yaw: -0.56 }],
  runWidth: 0.31, strideSlow: 2.6, strideFast: 6.9, stepLift: 0.75, carLean: 1.3, landDip: 0.06,
  springRate: 275, springDamp: 12,
  flip: { tip: -0.32, hop: 0.82, bulge: 0.45, lift: 0.56, carSquat: 0.13 },
});
