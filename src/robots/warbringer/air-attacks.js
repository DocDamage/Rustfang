// What he can do with his tracks off the ground. He files a complaint about it afterwards.
import { TURN } from '../strikes.js';

export const AIR_LIST = (at, LEGS, GROUND) => ({
  spike: [at({ ...LEGS, hip: [0, 0, 0], hipRot: [-0.1, 0, 0], chest: [-0.24, 0, 0], left: [0.5, 4.4, 0.3],
    right: [-0.6, 4.4, 0.2] }),
  at({ ...LEGS, hip: [0, 0, 0], hipRot: [0.5, 0, 0], chest: [0.34, 0, 0], left: [0.5, 1.6, 2.6],
    right: [-0.5, 1.8, 2.0] }),
  at({ ...LEGS, hip: [0, 0, 0], hipRot: [0.6, 0, 0], chest: [0.4, 0, 0], left: [0.6, 0.8, 2.1],
    right: [-0.6, 1.1, 1.6] })],
  // Feet together, flat, and forty tons of paperwork on top.
  fallingSlam: [at({ hip: [0, 0.1, 0], hipRot: [0.1, 0, 0], chest: [0.2, 0, 0], left: [1.1, 2.6, 1.0],
    right: [-1.2, 2.5, 0.7], footL: [0.5, 1.0, 0.4, 0], footR: [-0.5, 1.0, 0.4, 0], plant: 0 }),
  at({ hip: [0, 0.12, 0], hipRot: [-0.06, 0, 0], chest: [0.24, 0, 0], head: [0.4, 0], left: [0.9, 2.8, 1.1],
    right: [-0.9, 2.7, 0.8], elbowL: 1.4, elbowR: 1.4, footL: [0.46, 0, 0.2, -0.1], footR: [-0.46, 0, 0.2, -0.1],
    plant: 0 }),
  GROUND.groundSlam.follow, { landing: GROUND.groundSlam.hit }],
  spinKick: [at({ hip: [0, -0.2, 0], left: [1.3, 2.0, 1.0], right: [-1.6, 1.9, 0.6], spin: [0, -0.6, 0] }),
    at({ hip: [0, 0, 0], hipRot: [0.1, 0, 0], left: [1.6, 2.1, 0.6], right: [-2.5, 2.0, 0.4],
      spin: [0, TURN * 0.92, 0] }),
    at({ hip: [0, 0, 0], left: [1.4, 2.0, 0.8], right: [-2.2, 1.9, 0.4], spin: [0, TURN, 0] }), { through: true }],
  wallJab: [at({ chest: [0, -0.4, 0], right: [-1.5, 3.0, 0.0] }),
    at({ chest: [0.1, 0.35, 0], right: [-0.4, 2.4, 2.2] }),
    at({ chest: [0.1, 0.5, 0], right: [0.1, 2.0, 1.9] })],
  tearDown: [at({ left: [0.6, 4.0, 1.4], right: [-0.7, 3.8, 1.2] }),
    at({ hip: [0, -0.2, -0.5], hipRot: [0.25, 0, 0], chest: [0.3, 0, 0], left: [0.6, 1.5, 1.8],
      right: [-0.7, 1.6, 1.5] }),
    at({ hip: [0, -0.3, -0.4], chest: [0.4, 0, 0], left: [0.7, 0.9, 1.6], right: [-0.8, 1.2, 1.2] })],
});
