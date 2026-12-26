// All leg and spear: the tallest of the narrow ones. He leans a long way into a corner, and rears up to leave it.
import { arm, makeRig } from './make-rig.js';

export const RIG_MACHWRAITH = makeRig({
  hipHeight: 2.36, hipJoint: [0.24, -0.04, 0], waist: 0.32, chestRise: 0.74, neck: [0, 0.6, 0.08],
  thigh: 1.16, calf: 1.18, ankle: 0.22, centre: 2.2,
  arms: { L: arm([0.56, 0.3, 0], 0.86, 0.88), R: arm([-0.56, 0.3, 0], 0.86, 0.88) },
  stance: [{ x: 0.24, z: 0.6, yaw: 0.05 }, { x: -0.28, z: -0.56, yaw: -0.8 }],
  runWidth: 0.14, strideFast: 8.4, stepLift: 0.8, carLean: 0,
  bike: { lean: 0.42, drift: 0.66, rear: 0.3, stand: 0.06, axle: 1.05 },
  flip: { tip: 0.9, hop: 1.0, bulge: 0.28, lift: 0.25 },
});
