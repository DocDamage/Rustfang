// A gatehouse on legs. Everything is square, everything faces front, and he stands on his own tracks.
import { arm, makeRig } from './make-rig.js';

export const RIG_WARBRINGER = makeRig({
  hipHeight: 2.06, hipJoint: [0.5, -0.06, 0], waist: 0.42, chestRise: 0.84, neck: [0, 0.6, 0.2],
  thigh: 0.88, calf: 0.88, ankle: 0.62, centre: 2.1, hunch: [0.06, 0.08], handFloor: 0.45,
  arms: { L: arm([1.06, 0.26, 0], 0.92, 0.98), R: arm([-1.06, 0.26, 0], 0.92, 0.98) },
  stance: [{ x: 0.72, z: 0.3, yaw: 0.1 }, { x: -0.74, z: -0.3, yaw: -0.2 }],
  runWidth: 0.62, strideSlow: 2.0, strideFast: 4.6, stepLift: 0.4, landDip: 0.045, carLean: 0.35,
  flip: { tip: 0.22, bulge: 0.5, lift: 0.35, hop: 0.25 },
  turret: { z: -0.1, high: 1.28, trunnion: 0.45 }, // what the turret turns about, and what the gun tips about
});
