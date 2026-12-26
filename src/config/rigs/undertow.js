// The fins end just inside the feet when both impellers are feathered.
import { arm, makeRig } from './make-rig.js';

export const RIG = makeRig({
  hipHeight: 2.15, hipJoint: [0.35, -0.05, 0], waist: 0.34, chestRise: 0.8, neck: [0, 0.64, 0.12],
  thigh: 1.03, calf: 1.07, ankle: 0.22, centre: 2.1,
  arms: { L: arm([0.78, 0.43, 0], 0.91, 0.92), R: arm([-0.78, 0.43, 0], 0.91, 0.92) },
  stance: [{ x: 0.55, z: 0.39, yaw: 0.19 }, { x: -0.58, z: -0.5, yaw: -0.55 }],
  runWidth: 0.3, strideSlow: 3.15, strideFast: 7.2, stepLift: 0.45, carLean: 0.65,
  flip: { tip: 0.64, hop: 0.57, bulge: 0.53, lift: 0.55, stagger: 0.3 },
});
