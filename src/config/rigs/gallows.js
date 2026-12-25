// One arm is a crane. The boom hauls the truck upright.
import { arm, makeRig } from './make-rig.js';

export const RIG_GALLOWS = makeRig({
  hipHeight: 1.98, hipJoint: [0.46, -0.05, 0], thigh: 0.98, calf: 0.98, neck: [0.22, 0.72, 0.2],
  hunch: [0.02, 0.1],
  arms: { L: arm([0.98, 0.3, 0.02], 0.82, 0.84), R: arm([-1.22, 0.5, -0.05], 1.18, 1.5) },
  stance: [{ x: 0.62, z: 0.36, yaw: 0.3 }, { x: -0.66, z: -0.4, yaw: -0.45 }],
  runWidth: 0.52, strideFast: 5.8,
  flip: { tip: -0.5, bulge: 0.45, lift: 0.9, hop: 0.25 },
});
