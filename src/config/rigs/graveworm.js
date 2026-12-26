import { arm, makeRig } from './make-rig.js';

export const RIG_GRAVEWORM = makeRig({
  hipHeight: 2.09, hipJoint: [0.51, -0.05, 0], waist: 0.38, chestRise: 0.79, neck: [0, 0.69, 0.12],
  thigh: 0.93, calf: 0.92, ankle: 0.62, centre: 2.09, handFloor: 0.42,
  arms: { L: arm([1.07, 0.36, 0], 1, 1.04), R: arm([-1.07, 0.36, 0], 1, 1.04) },
  stance: [{ x: 0.8, z: 0.38, yaw: 0.11 }, { x: -0.8, z: -0.38, yaw: -0.39 }],
  runWidth: 0.53, strideSlow: 1.9, strideFast: 4.82, stepLift: 0.38, carLean: 0.2,
  flip: { tip: 0.14, hop: 0.44, bulge: 0.63, lift: 0.51 },
});
