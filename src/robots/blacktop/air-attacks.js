// The same few blows with nothing under him. He is no more excited about it.
import { TURN } from '../strikes.js';

export const AIR_LIST = (at, LEGS, GROUND) => ({
  // Turns over once and points both pipes at the ground.
  spike: [at({ ...LEGS, hipRot: [0.2, 0, 0], chest: [0.3, 0, 0], left: [0.4, 3.0, 0.8], right: [-0.4, 3.0, 0.8] }),
    at({ ...LEGS, hipRot: [0.6, 0, 0], chest: [0.35, 0, 0], head: [-0.2, 0], left: [0.3, 1.8, 1.9],
      right: [-0.3, 1.8, 1.9], elbowL: 0.3, elbowR: 0.3 }),
    at({ ...LEGS, hipRot: [0.3, 0, 0], chest: [0.1, 0, 0], left: [0.7, 2.6, 1.7], right: [-0.7, 2.6, 1.7] })],
  // Heel first, arms folded away.
  fallingSlam: [at({ hip: [0, 0.1, 0], hipRot: [-0.1, 0, 0], chest: [0.1, 0, 0], left: [0.6, 2.6, 0.5],
    right: [-0.6, 2.6, 0.5], footL: [0.15, 1.9, 1.1, -0.6], footR: [-0.2, 0.7, 0.2, 0.3], plant: 0 }),
  at({ hip: [0, 0.05, 0], hipRot: [-0.15, 0, 0], chest: [0.25, 0, 0], head: [0.4, 0], left: [1.1, 2.9, -0.4],
    right: [-1.1, 2.9, -0.4], footL: [0.12, -0.1, 0.5, -0.3], footR: [-0.2, 0.9, 0.1, 0.4], plant: 0 }),
  GROUND.groundSlam.follow, { landing: GROUND.groundSlam.hit }],
  spinKick: [at({ hip: [0, -0.2, 0], left: [0.8, 2.6, 0.4], right: [-0.8, 2.6, 0.4], spin: [0, -0.6, 0] }),
    at({ hipRot: [-0.1, 0, -0.1], left: [0.9, 2.5, -0.4], right: [-0.9, 2.7, -0.3], footL: [0.1, 1.8, 2.0, -1.0],
      footR: [-0.2, 0.3, -0.1, 0.5], plant: 0, spin: [0, TURN * 0.92, 0] }),
    at({ left: [0.8, 2.6, 0.2], footL: [0.2, 1.0, 1.0, -0.5], footR: [-0.2, 0.3, -0.1, 0.5], plant: 0,
      spin: [0, TURN, 0] }), { through: true }],
  wallJab: [at({ chest: [0, -0.4, 0], right: [-0.9, 3.4, -0.3] }),
    at({ chest: [0.1, 0.4, 0], right: [-0.1, 3.0, 2.1] }), at({ chest: [0.1, 0.4, 0], right: [0.2, 2.7, 1.7] })],
  tearDown: [at({ left: [0.4, 4.4, 1.2], right: [-0.4, 4.4, 1.2] }),
    at({ hip: [0, -0.2, -0.4], hipRot: [0.35, 0, 0], chest: [0.3, 0, 0], left: [0.4, 1.8, 1.7],
      right: [-0.4, 1.8, 1.7] }),
    at({ hip: [0, -0.3, -0.3], chest: [0.4, 0, 0], left: [0.5, 1.2, 1.3], right: [-0.5, 1.2, 1.3] })],
});
