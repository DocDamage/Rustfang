// The ones he throws with his boots off the ground, which is not a natural state for him.
import { TURN } from '../strikes.js';

export const AIR_LIST = (at, LEGS, GROUND) => ({
  spike: [at({ ...LEGS, hip: [0, 0, 0], hipRot: [-0.1, 0, 0], chest: [-0.3, 0, 0], left: [0.5, 5.0, -0.5],
    right: [-0.5, 5.0, -0.5] }),
  at({ ...LEGS, hip: [0, 0, 0], hipRot: [0.6, 0, 0], chest: [0.36, 0, 0], left: [0.45, 1.3, 3.0],
    right: [-0.45, 1.3, 3.0] }),
  at({ ...LEGS, hip: [0, 0, 0], hipRot: [0.75, 0, 0], chest: [0.45, 0, 0], left: [0.6, 0.3, 2.2],
    right: [-0.6, 0.3, 2.2] })],
  // Both boots, knees locked, and the whole hump coming down on top.
  fallingSlam: [at({ hip: [0, 0.1, 0], hipRot: [0.1, 0, 0], chest: [0.3, 0, 0], left: [2.0, 3.2, 0.2],
    right: [-2.0, 3.2, 0.2], footL: [0.6, 1.1, 0.5, 0], footR: [-0.6, 1.1, 0.5, 0], plant: 0 }),
  at({ hip: [0, 0.15, 0], hipRot: [-0.12, 0, 0], chest: [0.3, 0, 0], head: [0.5, 0], left: [2.3, 3.6, -0.2],
    right: [-2.3, 3.6, -0.2], footL: [0.5, 0.0, 0.3, -0.2], footR: [-0.5, 0.0, 0.3, -0.2], plant: 0 }),
  GROUND.groundSlam.follow, { landing: GROUND.groundSlam.hit }],
  spinKick: [at({ hip: [0, -0.2, 0], left: [1.7, 2.0, 0.8], right: [-1.7, 2.0, 0.8], spin: [0, -0.6, 0] }),
    at({ hip: [0, 0, 0], hipRot: [0.12, 0, 0], left: [3.0, 2.2, 0.2], right: [-3.0, 2.2, 0.2],
      spin: [0, TURN * 0.92, 0] }),
    at({ hip: [0, 0, 0], left: [2.7, 2.0, 0.2], right: [-2.7, 2.0, 0.2], spin: [0, TURN, 0] }), { through: true }],
  wallJab: [at({ chest: [0, -0.5, 0], right: [-1.9, 3.4, -0.5] }),
    at({ chest: [0.1, 0.4, 0], right: [-0.3, 2.4, 2.8] }),
    at({ chest: [0.1, 0.6, 0], right: [0.4, 1.9, 2.5] })],
  tearDown: [at({ left: [0.7, 4.3, 1.4], right: [-0.7, 4.3, 1.4] }),
    at({ hip: [0, -0.2, -0.6], hipRot: [0.3, 0, 0], chest: [0.35, 0, 0], left: [0.6, 1.3, 1.9],
      right: [-0.6, 1.3, 1.9] }),
    at({ hip: [0, -0.3, -0.5], chest: [0.5, 0, 0], left: [0.7, 0.5, 1.5], right: [-0.7, 0.5, 1.5] })],
});
