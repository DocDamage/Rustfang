// Tall and thin. The hearse stands on its tail and the limbs climb out.
import { arm, makeRig } from './make-rig.js';

export const RIG_PALLBEARER = makeRig({
  hipHeight: 2.6, hipJoint: [0.3, -0.05, 0], waist: 0.36, chestRise: 0.86, neck: [0, 0.72, 0.3],
  thigh: 1.26, calf: 1.3, ankle: 0.24, centre: 2.6, hunch: [0.05, 0.2],
  arms: { L: arm([0.74, 0.4, 0.05], 1.06, 1.16), R: arm([-0.74, 0.4, 0.05], 1.06, 1.16) },
  stance: [{ x: 0.36, z: 0.3, yaw: 0.2 }, { x: -0.36, z: -0.26, yaw: -0.3 }],
  runWidth: 0.24, strideSlow: 3.4, strideFast: 7.4, stepLift: 0.4, springRate: 120,
  flip: { tip: -0.8, bulge: 0.25, lift: 0.6, stagger: 0.42 },
});
