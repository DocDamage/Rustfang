// The showman is light on his feet, even after his booth has folded into his coat.
import { arm, makeRig } from './make-rig.js';

export const RIG_TILL = makeRig({
  hipHeight: 2.246, hipJoint: [0.305, -0.045, 0], waist: 0.397, chestRise: 0.802,
  neck: [0, 0.478, 0.054], thigh: 1.072, calf: 1.111, ankle: 0.209, centre: 2.495,
  arms: { L: arm([0.674, 0.242, 0], 0.804, 0.821), R: arm([-0.674, 0.242, 0], 0.804, 0.821) },
  stance: [{ x: 0.454, z: -0.417, yaw: 0.487 }, { x: -0.326, z: 0.395, yaw: -0.085 }],
  runWidth: 0.226, strideSlow: 3.294, strideFast: 6.721, stepLift: 0.362, landDip: 0.018,
  handFloor: 0.327, carLean: 0.93, headSteady: 0.86,
  flip: { tip: -0.382, hop: 0.431, bulge: 0.876, lift: 0.795 },
});
