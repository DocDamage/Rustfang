// Short legs and very long springs. The gloves reach the ground before the knees do.
import { arm, makeRig } from './make-rig.js';

export const RIG = makeRig({
  hipHeight: 2.15, hipJoint: [0.54, -0.05, 0], waist: 0.3, chestRise: 0.6, neck: [0, 0.56, 0.1],
  thigh: 0.74, calf: 0.84, ankle: 0.52, centre: 2.15,
  arms: { L: arm([1.2, 0.2, 0], 0.8, 0.7), R: arm([-1.2, 0.2, 0], 0.8, 0.7) },
  stance: [{ x: 0.72, z: 0.36, yaw: 0.3 }, { x: -0.72, z: -0.38, yaw: -0.42 }],
  runWidth: 0.42, strideSlow: 2.5, strideFast: 6.1, stepLift: 0.5, carLean: 0.9, landDip: 0.05,
  flip: { tip: 0.42, hop: 0.74, bulge: 0.62, lift: 0.5, stagger: 0.26 },
});
