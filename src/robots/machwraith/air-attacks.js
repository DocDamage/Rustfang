// The ones he throws off the ground, where he would rather be anyway.
import { TURN } from '../strikes.js';

export const AIR_LIST = (at, LEGS, GROUND) => ({
  // Over the top, heel first, with the pods pushing the wrong way up.
  spike: [at({ ...LEGS, hip: [0, 0.1, 0], hipRot: [-0.3, 0, 0], chest: [-0.2, 0, 0], left: [1.2, 3.6, 0],
    right: [-1.2, 3.6, 0], footR: [-0.2, 2.6, 0.9, -0.6] }),
  at({ hip: [0, 0.1, 0.1], hipRot: [0.35, 0, 0], chest: [0.3, 0, 0], left: [1.4, 3.2, -0.5], right: [-1.4, 3.2, -0.5],
    footL: [0.22, 1.1, -0.5, 0.9], footR: [-0.12, 0.9, 1.9, -0.3], plant: 0, jetL: 1.3, jetR: 1.3 }),
  at({ hip: [0, 0.1, 0.1], hipRot: [0.4, 0, 0], chest: [0.3, 0, 0], left: [1.4, 3.0, -0.5], right: [-1.4, 3.0, -0.5],
    footL: [0.22, 1.1, -0.5, 0.9], footR: [-0.12, 0.2, 1.5, 0.1], plant: 0 })],
  // A spear, thrown, by somebody who forgot to let go of it.
  fallingSlam: [at({ ...LEGS, hip: [0, 0.2, 0], hipRot: [-0.2, 0, 0], chest: [-0.2, 0, 0], left: [0.3, 4.5, 0.5],
    right: [-0.4, 4.7, 0.3], jetL: 1, jetR: 1 }),
  at({ hip: [0, 0.2, 0], hipRot: [1.15, 0, 0], chest: [0.1, 0, 0], head: [-0.7, 0], left: [0.7, 2.6, -0.3],
    right: [-0.35, 1.8, 2.0], footL: [0.16, 2.3, -1.6, 1.4], footR: [-0.16, 2.6, -1.5, 1.4], plant: 0, jetL: 1.6,
    jetR: 1.6 }),
  GROUND.groundSlam.follow, { landing: GROUND.groundSlam.hit }],
  spinKick: [at({ ...LEGS, hip: [0, -0.1, 0], chest: [0.15, -0.6, 0], spin: [0, -0.6, 0] }),
    at({ hip: [0, 0.05, 0], hipRot: [-0.15, 0, 0.5], chest: [0, 0, 0.25], left: [1.5, 3.4, -0.2],
      right: [-1.6, 3.4, -0.2], spin: [0, TURN * 0.7, 0], footL: [0.12, 0.3, 0, 0.3], footR: [-1.9, 2.0, 0.3, -0.2],
      plant: 0, jetL: 1, jetR: 1 }),
    at({ hip: [0, 0, 0], left: [1.5, 3.2, 0], right: [-1.5, 3.1, 0], spin: [0, TURN * 2, 0],
      footL: [0.2, 0.4, 0.2, 0.2],
      footR: [-0.9, 0.9, 0.2, 0], plant: 0 }), { through: true }],
  wallJab: [at({ chest: [0, -0.5, 0], right: [-1.5, 3.4, -0.6] }),
    at({ chest: [0.05, 0.5, 0], right: [-0.4, 3.2, 2.0], jetR: 1 }),
    at({ chest: [0.05, 0.7, 0], right: [-0.1, 3.0, 1.7] })],
  tearDown: [at({ hip: [0, 0.1, -0.3], left: [0.8, 4.4, 0.8], right: [-0.7, 4.7, 0.3] }),
    at({ hip: [0, -0.2, -0.6], hipRot: [0.2, 0.3, 0], chest: [0.35, 0.4, 0], left: [0.8, 3.3, 0.7],
      right: [-0.3, 1.9, 1.7], jetL: 1, jetR: 1 }),
    at({ hip: [0, -0.2, -0.6], hipRot: [0.2, 0.4, 0], chest: [0.45, 0.6, 0], left: [0.8, 3.0, 0.6],
      right: [0.0, 1.6, 1.3] })],
});
