// Tall, narrow and never quite standing: he hangs from his own shoulders and lets one toe touch the ground.
import { arm, makeRig } from './make-rig.js';

export const RIG_SKYREAVER = makeRig({
  hipHeight: 2.36, hipJoint: [0.28, -0.05, 0], waist: 0.36, chestRise: 0.72, neck: [0, 0.62, 0.06],
  thigh: 1.1, calf: 1.1, ankle: 0.3, centre: 2.3,
  arms: { L: arm([0.68, 0.32, 0], 0.92, 0.94), R: arm([-0.68, 0.32, 0], 0.92, 0.94) },
  stance: [{ x: 0.3, z: 0.42, yaw: 0.05 }, { x: -0.34, z: -0.4, yaw: -0.55 }],
  runWidth: 0.16, strideFast: 7.2, stepLift: 0.7, carLean: -2.6,
  flip: { tip: -0.5, hop: 1.3, bulge: 0.4, lift: 0.5, split: 0.15 },
});
