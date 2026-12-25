// A gorilla on its knuckles. The sides of the truck drop to become arms.
import { arm, makeRig } from './make-rig.js';

export const RIG_GREASETRAP = makeRig({
  hipHeight: 1.62, hipJoint: [0.56, -0.1, -0.05], waist: 0.35, chestRise: 0.95, neck: [0, 0.74, 0.92],
  thigh: 0.8, calf: 0.74, ankle: 0.32, centre: 1.9, hunch: [0.28, 0.26], handFloor: 0.84,
  arms: { L: arm([1.42, 0.34, 0.06], 1.14, 1.24), R: arm([-1.42, 0.34, 0.06], 1.14, 1.24) },
  stance: [{ x: 0.84, z: -0.1, yaw: 0.45 }, { x: -0.84, z: -0.3, yaw: -0.45 }],
  runWidth: 0.7, strideSlow: 2.6, strideFast: 6.4, stepLift: 0.5, landDip: 0.045,
  flip: { split: 0.9, bulge: 0.2, lift: 0.1, hop: 0.12 },
});
