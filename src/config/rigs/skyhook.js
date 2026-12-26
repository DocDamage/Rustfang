import { arm, makeRig } from './make-rig.js';

export const RIG_SKYHOOK = makeRig({
  hipHeight: 2.34, hipJoint: [0.41, -0.05, 0], waist: 0.34, chestRise: 0.83, neck: [0, 0.68, 0.12],
  thigh: 1.14, calf: 1.21, ankle: 0.26, centre: 2.34, handFloor: 0.42,
  arms: { L: arm([0.87, 0.36, 0], 0.98, 1), R: arm([-0.87, 0.36, 0], 0.98, 1) },
  stance: [{ x: 0.6, z: 0.38, yaw: 0.11 }, { x: -0.6, z: -0.38, yaw: -0.39 }],
  runWidth: 0.4, strideSlow: 3.4, strideFast: 7.52, stepLift: 0.68, carLean: 0.29,
  flip: { tip: 0.49, hop: 0.44, bulge: 0.63, lift: 0.51 },
  turret: { z: -0.84, high: 1.93, trunnion: 0.4 },
});
