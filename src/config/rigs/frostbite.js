// The groomer's front axle spreads out into broad shoulders. Each foot bears claws.
import { arm, makeRig } from './make-rig.js';

export const RIG = makeRig({
  hipHeight: 2.08, hipJoint: [0.36, -0.04, 0], waist: 0.35, chestRise: 0.79, neck: [0, 0.63, 0.04],
  thigh: 0.98, calf: 1.02, ankle: 0.24, centre: 2.2,
  arms: { L: arm([0.87, 0.41, 0], 0.86, 0.94), R: arm([-0.87, 0.41, 0], 0.86, 0.94) },
  stance: [{ x: 0.62, z: 0.43, yaw: 0.22 }, { x: -0.61, z: -0.41, yaw: -0.53 }],
  runWidth: 0.44, strideSlow: 2.9, strideFast: 6.45, stepLift: 0.56, carLean: 0.46,
  flip: { tip: 0.44, hop: 0.41, bulge: 0.68, lift: 0.43, stagger: 0.32 },
});
