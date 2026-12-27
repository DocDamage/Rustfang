// Stilts. Most of the height is below the hip, and the feet never stand far from one line.
import { arm, makeRig } from './make-rig.js';

export const RIG = makeRig({
  hipHeight: 2.8, hipJoint: [0.25, -0.04, 0], waist: 0.32, chestRise: 0.55, neck: [0, 0.26, 0.06],
  thigh: 1.1, calf: 1.2, ankle: 0.46, centre: 2.4,
  arms: { L: arm([0.5, -0.06, 0], 0.78, 0.8), R: arm([-0.5, -0.06, 0], 0.78, 0.8) },
  stance: [{ x: 0.34, z: 0.46, yaw: 0.1 }, { x: -0.3, z: -0.48, yaw: -0.5 }],
  runWidth: 0.14, strideSlow: 2.95, strideFast: 7.5, stepLift: 0.48, carLean: -0.86,
  flip: { tip: -0.5, hop: 0.7, bulge: 0.44, lift: 0.48, stagger: 0.28 },
});
