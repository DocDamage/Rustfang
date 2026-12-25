// Hunched and low, all jaw and hump. The body splits down the middle and each half goes its own way.
import { arm, makeRig } from './make-rig.js';

export const RIG_GUTTERMAW = makeRig({
  hipHeight: 1.5, hipJoint: [0.52, -0.05, 0], waist: 0.26, chestRise: 0.66, neck: [0, 0.42, 0.54],
  thigh: 0.8, calf: 0.78, ankle: 0.26, centre: 1.8, hunch: [0.3, 0.42], handFloor: 0.62,
  arms: { L: arm([1.18, 0.34, 0.1], 0.98, 1.0), R: arm([-1.18, 0.34, 0.1], 0.98, 1.0) },
  stance: [{ x: 0.82, z: 0.3, yaw: 0.35 }, { x: -0.82, z: -0.2, yaw: -0.45 }],
  runWidth: 0.62, strideSlow: 1.9, strideFast: 4.4, stepLift: 0.42, landDip: 0.045,
  flip: { split: 1.3, bulge: 0.2, lift: 0.25, hop: 0.3 },
});
