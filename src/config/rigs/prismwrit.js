// Skids split at the hinge to give Prismwrit the longest stride of this set.
import { arm, makeRig } from './make-rig.js';

export const RIG = makeRig({
  hipHeight: 2.24, hipJoint: [0.28, -0.03, 0], waist: 0.33, chestRise: 0.71, neck: [0, 0.6, 0.06],
  thigh: 1.09, calf: 1.15, ankle: 0.21, centre: 2.2,
  arms: { L: arm([0.69, 0.37, 0], 0.83, 0.98), R: arm([-0.69, 0.37, 0], 0.83, 0.98) },
  stance: [{ x: 0.6, z: 0.3, yaw: 0.19 }, { x: -0.52, z: -0.39, yaw: -0.62 }],
  runWidth: 0.21, strideSlow: 2.65, strideFast: 7.4, stepLift: 0.36, carLean: -0.94,
  flip: { tip: -0.55, hop: 0.61, bulge: 0.49, lift: 0.42, stagger: 0.31 },
});
