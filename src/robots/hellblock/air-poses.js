// Attacks thrown in the air, off a wall, or straight out of a flip.
import { pose } from '../pose.js';
import { GUARD, RISE } from './base-poses.js';
import { PUNCH_POSES } from './punch-poses.js';

const LEGS = { footL: [0.45, 0.7, 0.45, 0.2], footR: [-0.45, 0.35, -0.55, 0.7], plant: 0 };
const inAir = (set) => ({
  wind: pose(LEGS, set.wind), hit: pose(LEGS, set.hit), follow: pose(LEGS, set.follow),
});
const air = (fields) => pose({ ...LEGS, ...fields }, GUARD);
const TURN = Math.PI * 2;

export const AIR_POSES = {
  airJab: inAir(PUNCH_POSES.jab),
  airCross: inAir(PUNCH_POSES.cross),
  spike: {
    wind: air({ chest: [-0.5, 0, 0], handL: [0.35, 1.85, -0.25], handR: [-0.35, 1.85, -0.25], elbowL: 0.7,
      elbowR: 0.7, jetL: 0.6, jetR: 0.6 }),
    hit: air({ hipRot: [0.35, 0, 0], chest: [0.7, 0, 0], handL: [0.3, -0.5, 1.5], handR: [-0.3, -0.5, 1.5],
      jetL: 1.4, jetR: 1.4, footL: [0.45, 0.9, -0.5, 0.8], footR: [-0.45, 0.7, -0.8, 0.9] }),
    follow: air({ hipRot: [0.3, 0, 0], chest: [0.8, 0, 0], handL: [0.5, -0.9, 0.9], handR: [-0.5, -0.9, 0.9] }),
  },
  fallingSlam: {
    landing: PUNCH_POSES.groundSlam.hit,
    wind: pose({ hip: [0, 0.1, 0], chest: [-0.4, -0.4, 0], handL: [0.8, 0.6, 1.0], handR: [-0.8, 1.6, -0.4],
      jetR: 1, footL: [0.45, 0.95, 0.5, 0.2], footR: [-0.45, 0.8, -0.2, 0.6] }, RISE),
    hit: pose({ hipRot: [0.9, 0, 0], chest: [0.6, 0.4, 0], head: [-0.6, 0], handL: [1.3, 0.8, -0.5],
      handR: [-0.35, 0.35, 1.9], jetL: 0.8, jetR: 1.8, footL: [0.4, 1.6, -0.7, 1.1],
      footR: [-0.4, 1.4, -1.0, 1.2] }, RISE),
    follow: PUNCH_POSES.groundSlam.follow,
  },
  spinKick: {
    through: true,
    wind: air({ hip: [0, -0.35, 0], hipRot: [0.1, 0, 0], chest: [0.2, -0.6, 0], spin: [0, 0.7, 0],
      footL: [0.2, 0, 0, 0], footR: [-0.7, 0.6, 0.1, 0] }),
    hit: air({ hip: [0, -0.1, 0], hipRot: [0, 0, 0.42], chest: [0.05, 0, 0.2], spin: [0, TURN * 0.35, 0],
      handL: [1.2, -0.2, 0.5], handR: [-1.6, 0.6, -0.2], footL: [0.15, 0, 0, 0], footR: [-1.85, 1.75, 0.25, -0.2] }),
    follow: air({ hip: [0, -0.3, 0], hipRot: [0, 0, 0.2], spin: [0, TURN, 0], footL: [0.3, 0, 0.1, 0],
      footR: [-1.1, 0.7, 0.2, 0] }),
  },
  hoodSmash: PUNCH_POSES.groundSlam,
  wallJab: {
    wind: air({ hip: [0, 0, -0.45], hipRot: [0, 0.4, 0], chest: [0, -0.6, 0], handL: [0.75, 0.95, 0.95],
      handR: [-1.3, 0.3, -0.7], footL: [0.5, 0.75, 0.7, -1.1], footR: [-0.5, 0.2, 0.7, -1.1] }),
    hit: air({ hip: [0, 0, -0.35], hipRot: [0, 0.2, 0], chest: [0.05, 0.5, 0], handL: [0.75, 0.95, 0.95],
      handR: [-0.3, 0.6, 1.2], jetR: 1, footL: [0.5, 0.75, 0.7, -1.1], footR: [-0.5, 0.2, 0.7, -1.1] }),
    follow: air({ hip: [0, 0, -0.4], chest: [0, 0.2, 0], handL: [0.75, 0.95, 0.95], handR: [-0.8, 0.4, 0.6],
      footL: [0.5, 0.75, 0.7, -1.1], footR: [-0.5, 0.2, 0.7, -1.1] }),
  },
  tearDown: {
    wind: air({ hip: [0, 0.1, -0.35], chest: [-0.1, 0.2, 0], handL: [0.5, 1.4, 0.9], handR: [-0.6, 1.3, 0.9],
      footL: [0.6, 0.7, 0.7, -1.1], footR: [-0.6, 0.2, 0.7, -1.1] }),
    hit: air({ hip: [0, -0.2, -0.75], hipRot: [-0.3, 0.6, 0], chest: [0.3, 0.9, 0], handL: [0.4, -0.2, 1.3],
      handR: [-0.9, -0.6, 0.8], jetL: 1, jetR: 1, footL: [0.6, 0.7, 0.7, -1.1], footR: [-0.6, 0.2, 0.7, -1.1] }),
    follow: air({ hip: [0, -0.2, -0.7], hipRot: [-0.2, 0.9, 0], chest: [0.4, 1.1, 0], handL: [0.9, -0.9, 0.7],
      handR: [-1.0, -1.0, 0.2], footL: [0.6, 0.7, 0.7, -1.1], footR: [-0.6, 0.2, 0.7, -1.1] }),
  },
};
