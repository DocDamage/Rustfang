// A swordsman's build: level shoulders, long legs under something wide, and no more movement than the job needs.
import { arm, makeRig } from './make-rig.js';

export const RIG_BLACKTOP = makeRig({
  hipHeight: 2.14, hipJoint: [0.33, -0.05, 0], waist: 0.36, chestRise: 0.86, neck: [0, 0.68, 0.06],
  thigh: 1.04, calf: 1.08, ankle: 0.23, centre: 2.15,
  arms: { L: arm([0.76, 0.42, -0.02], 0.88, 0.94), R: arm([-0.76, 0.42, -0.02], 0.88, 0.94) },
  stance: [{ x: 0.46, z: 0.5, yaw: 0.06 }, { x: -0.46, z: -0.46, yaw: -0.8 }],
  runWidth: 0.24, strideSlow: 2.7, strideFast: 7.0, stepLift: 0.42, carLean: 0.55, landDip: 0.03,
  flip: { tip: -0.35, hop: 0.35, bulge: 0.3, lift: 0.3 },
});
