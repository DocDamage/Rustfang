// A slim fencer. The bike somersaults off its front wheel.
import { arm, makeRig } from './make-rig.js';

export const RIG_SAWTOOTH = makeRig({
  hipHeight: 2.22, hipJoint: [0.29, -0.04, 0], waist: 0.3, chestRise: 0.72, neck: [0, 0.6, 0.08],
  thigh: 1.1, calf: 1.12, ankle: 0.2, centre: 2.1,
  arms: { L: arm([0.68, 0.34, 0], 0.86, 0.86), R: arm([-0.72, 0.34, 0], 0.86, 0.8) },
  stance: [{ x: 0.3, z: -0.62, yaw: 0.7 }, { x: -0.26, z: 0.62, yaw: -0.05 }],
  // Three wheels stay flat on the road, so the frame leans only a little or it would lift off its own axles.
  runWidth: 0.2, strideFast: 7.2, stepLift: 0.8, carLean: -0.6,
  flip: { somersault: 1, hop: 1.1, bulge: 0.3, lift: 0.2 },
});
