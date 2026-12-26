// All leg. Runs on his toes, never square to anybody, with a wheel on each shoulder and the big one on his back.
import { arm, makeRig } from './make-rig.js';

export const RIG_SKIDRIFT = makeRig({
  hipHeight: 2.16, hipJoint: [0.27, -0.04, 0], waist: 0.32, chestRise: 0.7, neck: [0, 0.56, 0.1],
  thigh: 1.06, calf: 1.12, ankle: 0.22, centre: 2.05,
  arms: { L: arm([0.62, 0.32, 0], 0.84, 0.86), R: arm([-0.62, 0.32, 0], 0.84, 0.86) },
  stance: [{ x: 0.34, z: 0.5, yaw: 0.05 }, { x: -0.34, z: -0.52, yaw: -0.7 }],
  runWidth: 0.18, strideFast: 7.6, stepLift: 0.85, carLean: 0.7,
  flip: { tip: 0.5, hop: 0.9, bulge: 0.35, lift: 0.3 },
});
