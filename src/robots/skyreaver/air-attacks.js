// Where he would rather be.
import { TURN } from '../strikes.js';

const TUCKED = { footL: [0.2, 1.2, 0.3, 0.9], footR: [-0.2, 0.9, -0.3, 1.1], plant: 0 };

export const AIR_LIST = (at, LEGS, GROUND) => ({
  spike: [at({ ...LEGS, hipRot: [-0.15, 0, 0], chest: [-0.3, 0, 0], left: [0.4, 5.4, -0.3], right: [-0.4, 5.4, -0.3] }),
    at({ ...LEGS, hipRot: [0.5, 0, 0], chest: [0.3, 0, 0], left: [0.3, 2.2, 2.2], right: [-0.3, 2.2, 2.2] }),
    at({ ...LEGS, hipRot: [0.65, 0, 0], chest: [0.4, 0, 0], left: [0.4, 1.4, 1.6], right: [-0.4, 1.4, 1.6] })],
  // A stoop: point down, everything else straight up behind it.
  fallingSlam: [at({ ...TUCKED, hipRot: [0.2, 0, 0], chest: [0.1, 0, 0], left: [1.5, 4.2, -0.4],
    right: [-0.6, 5.0, 0.4] }),
  at({ hip: [0, 0.1, 0], hipRot: [0.5, 0, 0], chest: [0.3, 0, 0], head: [0.1, 0], left: [1.5, 4.6, -0.9],
    right: [-0.25, 2.0, 1.7], footL: [0.2, 1.3, -0.9, 1.2], footR: [-0.2, 1.0, -1.2, 1.3], plant: 0 }),
  GROUND.groundSlam.follow, { landing: GROUND.groundSlam.hit }],
  spinKick: [at({ hip: [0, 0, 0], left: [0.9, 3.4, 0.9], right: [-1.2, 3.4, 0.6], spin: [0, -0.7, 0] }),
    at({ hip: [0, 0, 0], hipRot: [-0.15, 0, 0.1], left: [1.7, 3.9, 0], right: [-2.0, 3.4, 0.2],
      footL: [0.2, 0.7, 0.2, 0.7], footR: [-0.5, 1.7, 1.7, -0.3], plant: 0, spin: [0, TURN * 0.92, 0] }),
    at({ hip: [0, 0, 0], left: [1.6, 3.6, 0.2], right: [-1.7, 3.3, 0.2], spin: [0, TURN, 0] }), { through: true }],
  wallJab: [at({ chest: [0, -0.5, 0], right: [-1.5, 4.0, -0.4] }),
    at({ chest: [0.1, 0.4, 0], right: [-0.2, 3.2, 2.2] }), at({ chest: [0.1, 0.6, 0], right: [0.3, 2.8, 1.9] })],
  tearDown: [at({ left: [0.5, 5.0, 1.0], right: [-0.5, 5.0, 1.0] }),
    at({ hip: [0, -0.2, -0.5], hipRot: [0.3, 0, 0], chest: [0.3, 0, 0], left: [0.4, 2.0, 1.5],
      right: [-0.4, 2.0, 1.5] }),
    at({ hip: [0, -0.3, -0.4], chest: [0.4, 0, 0], left: [0.5, 1.3, 1.3], right: [-0.5, 1.3, 1.3] })],
  // Arms out, chest out, and an expression. The boxes on his shoulders do the rest.
  aerial_barrage: [at({ ...TUCKED, hipRot: [0.1, 0, 0], chest: [0.25, 0, 0], left: [0.5, 3.2, 1.1],
    right: [-0.7, 3.0, 1.0] }),
  at({ hip: [0, 0.1, -0.1], hipRot: [-0.22, 0, 0], chest: [-0.12, 0, 0], head: [0.3, 0], left: [1.9, 4.2, -0.2],
    right: [-1.9, 3.8, 0.1], footL: [0.2, 0.9, 0.5, 0.6], footR: [-0.16, 0.05, -0.2, 1.1], plant: 0, jetL: 0.6,
    jetR: 0.6 }),
  at({ hip: [0, 0.05, -0.1], hipRot: [-0.1, 0, 0], chest: [0, 0, 0], head: [0.2, 0], left: [1.7, 3.6, 0.1],
    right: [-1.7, 3.3, 0.2], ...LEGS })],
  // One boot, one tooth, and the rest of him on top of it, sitting up straight.
  gravity_drop: [at({ ...TUCKED, left: [1.2, 4.4, 0.4], right: [-1.2, 4.0, 0.4] }),
    at({ hip: [0, 0.15, 0], hipRot: [-0.05, 0, 0], chest: [0.02, 0, 0], head: [0.45, 0], left: [1.7, 4.7, -0.3],
      right: [-1.6, 4.4, -0.2], footL: [0.3, 1.2, 0.5, 0.6], footR: [-0.1, -0.1, 0.05, 0], plant: 0, jetL: 0.8,
      jetR: 0.8 }),
    at({ hip: [0, -0.5, 0.05], hipRot: [0.15, 0, 0], chest: [0.1, 0, 0], left: [1.6, 3.4, 0.3],
      right: [-1.5, 2.8, 0.4] }),
    { landing: at({ hip: [0, -1.05, 0], hipRot: [0.3, 0, 0], chest: [0.25, 0, 0], head: [-0.4, 0],
      left: [1.6, 2.6, -0.3], right: [-1.2, 1.7, 0.8], footL: [0.35, 0, 0.6, 0], footR: [-0.35, 0.1, -0.7, 0.8],
      plant: 0 }) }],
});
