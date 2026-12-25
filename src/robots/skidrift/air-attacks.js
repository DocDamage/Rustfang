// Where he would rather be. Nobody up here can stand on his toes.
import { TURN } from '../strikes.js';

export const AIR_LIST = (at, LEGS, GROUND) => ({
  spike: [at({ ...LEGS, hip: [0, 0, 0], hipRot: [-0.2, 0, 0], chest: [-0.35, 0, 0], left: [0.3, 5.0, -0.4],
    right: [-0.3, 5.0, -0.4] }),
  at({ ...LEGS, hip: [0, 0, 0], hipRot: [0.5, 0, 0], chest: [0.3, 0, 0], left: [0.2, 2.2, 2.2],
    right: [-0.2, 2.2, 2.2] }),
  at({ ...LEGS, hip: [0, 0, 0], hipRot: [0.7, 0, 0], chest: [0.4, 0, 0], left: [0.7, 0.9, 1.4],
    right: [-0.7, 0.9, 1.4] })],
  // Comes down on the points.
  fallingSlam: [at({ hip: [0, 0.1, 0], chest: [-0.2, 0, 0], left: [0.8, 4.8, 0.2], right: [-0.8, 4.8, 0.2],
    footL: [0.2, 1.2, 0.4, 0.3], footR: [-0.2, 1.2, 0.4, 0.3], plant: 0 }),
  at({ hip: [0, 0.2, 0], hipRot: [0.5, 0, 0], chest: [0.5, 0, 0], head: [0.2, 0], left: [0.3, 1.0, 1.4],
    right: [-0.3, 1.0, 1.4], footL: [0.25, 1.1, -1.0, 1.0], footR: [-0.25, 0.9, -1.2, 1.0], plant: 0 }),
  GROUND.groundSlam.follow, { landing: GROUND.groundSlam.hit }],
  spinKick: [at({ hip: [0, 0, 0], left: [1.2, 2.6, 0.6], right: [-1.2, 2.6, 0.6], spin: [0, -0.7, 0], ...LEGS }),
    at({ hip: [0, 0, 0], hipRot: [-0.25, 0, 0.2], left: [1.3, 2.9, -0.6], right: [-1.2, 2.6, 0.7],
      footL: [0.1, 0.6, 0, 0.6], footR: [-0.4, 1.8, 1.7, -0.3], plant: 0, spin: [0, TURN * 0.9, 0] }),
    at({ hip: [0, 0, 0], left: [1.2, 2.6, 0.6], right: [-1.2, 2.6, 0.6], spin: [0, TURN, 0], ...LEGS }),
    { through: true }],
  wallJab: [at({ chest: [0, -0.6, 0], right: [-1.4, 3.7, -0.5] }),
    at({ chest: [0.1, 0.5, 0], right: [-0.2, 2.7, 2.1] }), at({ chest: [0.1, 0.9, 0], right: [0.9, 2.0, 1.6] })],
  tearDown: [at({ left: [0.6, 4.5, 0.9], right: [-0.6, 4.5, 0.9] }),
    at({ hip: [0, -0.2, -0.4], hipRot: [0.3, 0, 0], chest: [0.35, 0, 0], left: [0.4, 1.7, 1.6],
      right: [-0.4, 1.7, 1.6] }),
    at({ hip: [0, -0.3, -0.4], chest: [0.5, 0, 0], left: [0.6, 0.9, 1.2], right: [-0.6, 0.9, 1.2] })],
  // Off the bricks, heel first, laid out flat.
  skidrift_kick: [at({ hip: [0, -0.3, 0], hipRot: [0.5, 0, 0], chest: [0.5, 0, 0], left: [0.8, 2.2, 0.3],
    right: [-0.8, 2.2, 0.3], footL: [0.2, 0.9, 0.2, 0.2], footR: [-0.2, 1.0, 0.3, 0.2], plant: 0 }),
  at({ hip: [0, 0.1, 0.2], hipRot: [-1.15, 0.2, 0], chest: [0.35, 0, 0], head: [0.7, 0], left: [1.0, 2.6, -0.7],
    right: [-1.0, 2.6, -0.7], footL: [0.12, 1.6, 0.6, 0.2], footR: [-0.1, 1.9, 2.0, -0.9], plant: 0, jetR: 1.5 }),
  at({ hip: [0, 0, 0], hipRot: [-0.4, 0, 0], left: [1.6, 3.0, 0.1], right: [-1.6, 3.0, 0.1],
    footL: [0.2, 0.8, 0.6, 0.2], footR: [-0.2, 0.4, 0.9, 0], plant: 0 })],
});
