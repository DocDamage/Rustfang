// Grease Trap: one hand always on the ground, holding him up, and the other one coming from behind it. When it is both,
// he has to stand up first.
import { pose } from '../pose.js';
import { lifted, strikes, TURN } from '../strikes.js';
import { GUARD, reaching } from './reaching.js';

const LEGS = { footL: [0.62, 0.55, -0.1, 0.5], footR: [-0.62, 0.45, -0.4, 0.8], plant: 0 };
const [L, R] = [[1.6, 0.78, 1.3], [-1.6, 0.78, 1.1]]; // knuckles down
/** A blow with the fists where they should be in the world, measured from between his feet. */
const at = (fields) => reaching({ left: L, right: R, ...fields }, GUARD);
const STOOD = { hip: [0, 0.02, -0.15], hipRot: [-0.05, 0, 0] }; // on his hind legs

const GROUND = strikes(GUARD, {
  // Slaps, open handed, each with a year of washing up behind it.
  jab: [at({ hip: [0, -0.1, -0.35], hipRot: [0.3, 0.1, 0], chest: [0.2, 0.35, 0.1], left: [2.6, 1.9, -0.1] }),
    at({ hip: [0, -0.12, -0.1], hipRot: [0.35, -0.15, 0], chest: [0.24, -0.35, -0.05], left: [0.3, 2.0, 2.75] }),
    at({ hip: [0, -0.12, -0.15], hipRot: [0.35, -0.2, 0], chest: [0.24, -0.5, -0.05], left: [-0.7, 1.8, 2.3] })],
  cross: [at({ hip: [0, -0.1, -0.35], hipRot: [0.3, -0.1, 0], chest: [0.2, -0.35, -0.1], right: [-2.6, 1.9, -0.1] }),
    at({ hip: [0, -0.12, -0.1], hipRot: [0.35, 0.15, 0], chest: [0.24, 0.35, 0.05], right: [-0.3, 2.0, 2.75] }),
    at({ hip: [0, -0.12, -0.15], hipRot: [0.35, 0.2, 0], chest: [0.24, 0.5, 0.05], right: [0.7, 1.8, 2.3] })],
  // Under and up, the way you get something off a hot plate.
  hook: [at({ hip: [0, -0.25, -0.3], hipRot: [0.4, 0.2, 0], chest: [0.4, 0.3, 0], left: [1.9, 0.5, -0.5] }),
    at({ hip: [0, -0.2, 0], hipRot: [0.3, -0.1, 0], chest: [0.1, -0.2, 0], left: [0.6, 1.3, 2.8] }),
    at({ hip: [0, -0.1, -0.1], hipRot: [0.2, -0.2, 0], chest: [0, -0.35, 0], left: [0.2, 3.2, 2.2] })],
  // Both arms, wide, along the counter.
  rushEnder: [at({ ...STOOD, chest: [0, 0.6, 0.1], left: [2.6, 2.5, -0.4], right: [0.2, 2.4, 1.7] }),
    at({ hip: [0, -0.2, 0.2], hipRot: [0.3, 0, 0], chest: [0.25, 0, 0], left: [1.2, 1.6, 2.9],
      right: [-1.2, 1.6, 2.9] }),
    at({ hip: [0, -0.2, 0.1], hipRot: [0.3, -0.2, 0], chest: [0.2, -0.6, 0], left: [-0.6, 1.5, 2.6],
      right: [-2.7, 1.6, 0.5] })],
  // First side: overarm, straight down the middle.
  straight: [at({ hip: [0, -0.05, -0.5], hipRot: [0.1, -0.2, 0], chest: [0, -0.5, -0.1], right: [-1.7, 3.4, -0.9] }),
    at({ hip: [0, -0.2, 0.2], hipRot: [0.4, 0.2, 0], chest: [0.3, 0.45, 0], right: [-0.3, 1.8, 3.3] }),
    at({ hip: [0, -0.25, 0.1], hipRot: [0.4, 0.2, 0], chest: [0.35, 0.55, 0], right: [-0.1, 1.0, 3.0] })],
  // Second side.
  poundTwo: [at({ hip: [0, -0.05, -0.4], hipRot: [0.1, 0.2, 0], chest: [0, 0.5, 0.1], left: [1.7, 3.4, -0.9],
    right: [-0.9, 0.9, 1.9] }),
  at({ hip: [0, -0.2, 0.2], hipRot: [0.4, -0.2, 0], chest: [0.3, -0.45, 0], left: [0.3, 1.8, 3.3] }),
  at({ hip: [0, -0.25, 0.1], hipRot: [0.4, -0.2, 0], chest: [0.35, -0.55, 0], left: [0.1, 1.0, 3.0] })],
  // And both, from as high as they go.
  tenderize: [at({ hip: [0, 0.12, -0.2], hipRot: [-0.15, 0, 0], chest: [-0.35, 0, 0], head: [0.3, 0],
    left: [0.55, 5.1, -0.3], right: [-0.55, 5.1, -0.3] }),
  at({ hip: [0, -0.4, 0.3], hipRot: [0.6, 0, 0], chest: [0.5, 0, 0], head: [-0.5, 0], left: [0.5, 1.0, 3.2],
    right: [-0.5, 1.0, 3.2] }),
  at({ hip: [0, -0.42, 0.2], hipRot: [0.6, 0, 0], chest: [0.5, 0, 0], head: [-0.6, 0], left: [0.6, 0.6, 2.9],
    right: [-0.6, 0.6, 2.9] })],
  // Turns his whole back on them, which is the last warning.
  haymaker: [at({ hip: [0, -0.2, -0.4], hipRot: [0.2, -0.8, 0], chest: [0.1, -0.9, 0], right: [-1.4, 1.6, -2.3],
    left: [1.3, 0.8, 1.6] }),
  at({ hip: [0, -0.25, 0.5], hipRot: [0.4, 0.3, 0], chest: [0.3, 0.6, 0], right: [-0.2, 1.9, 3.6],
    left: [1.9, 0.9, 0] }),
  at({ hip: [0, -0.3, 0.4], hipRot: [0.4, 0.5, 0], chest: [0.35, 0.9, 0], right: [1.0, 1.4, 3.0],
    left: [1.9, 0.8, -0.3] })],
  // Spatula. Both hands under, and over it goes.
  uppercut: [at({ hip: [0, -0.4, 0], hipRot: [0.6, 0, 0], chest: [0.45, 0, 0], head: [-0.4, 0], left: [0.6, 0.35, 1.7],
    right: [-0.6, 0.35, 1.7] }),
  at({ ...STOOD, hip: [0, 0.15, 0], chest: [-0.2, 0, 0], head: [-0.4, 0], left: [0.6, 3.9, 2.3],
    right: [-0.6, 3.9, 2.3] }),
  at({ ...STOOD, hip: [0, 0.15, -0.1], chest: [-0.4, 0, 0], head: [-0.4, 0], left: [1.1, 5.0, 0.7],
    right: [-1.1, 5.0, 0.7] })],
  // Both thumbs in, and pulls it open.
  guardBreak: [at({ ...STOOD, chest: [0, 0, 0], left: [0.4, 3.8, 1.5], right: [-0.4, 3.8, 1.5] }),
    at({ hip: [0, -0.2, 0.2], hipRot: [0.35, 0, 0], chest: [0.3, 0, 0], left: [0.35, 1.9, 3.1],
      right: [-0.35, 1.9, 3.1] }),
    at({ hip: [0, -0.15, 0.1], hipRot: [0.2, 0, 0], chest: [0.1, 0, 0], left: [2.8, 2.4, 1.6],
      right: [-2.8, 2.4, 1.6] })],
  // The belly flop, from standing.
  groundSlam: [at({ hip: [0, 0.2, -0.3], hipRot: [-0.2, 0, 0], chest: [-0.35, 0, 0], head: [0.2, 0],
    left: [2.4, 4.3, 0.3], right: [-2.4, 4.3, 0.3] }),
  at({ hip: [0, -0.6, 0.4], hipRot: [1.0, 0, 0], chest: [0.35, 0, 0], head: [-0.8, 0], left: [1.5, 0.6, 2.8],
    right: [-1.5, 0.6, 2.8], footL: [0.85, 0.1, -0.8, 0.5], footR: [-0.85, 0.1, -0.9, 0.5], plant: 0 }),
  at({ hip: [0, -0.5, 0.1], hipRot: [0.7, 0, 0], chest: [0.4, 0, 0], head: [-0.6, 0], left: [1.4, 0.7, 2.2],
    right: [-1.4, 0.7, 2.2] })],
  lunge: [at({ hip: [0, -0.4, -0.4], hipRot: [0.5, 0, 0], chest: [0.3, 0, 0], head: [-0.4, 0], left: [1.5, 0.8, 0.8],
    right: [-1.5, 0.8, 0.8] }),
  at({ hip: [0, 0, 0.3], hipRot: [0.9, 0, 0], chest: [0.1, 0, 0], head: [-0.7, 0], left: [0.7, 2.0, 3.4],
    right: [-0.7, 2.0, 3.4], footL: [0.6, 0.6, -1.0, 0.9], footR: [-0.6, 0.5, -1.2, 1.0], plant: 0 }),
  at({ hip: [0, -0.2, 0.2], hipRot: [0.7, 0, 0], chest: [0.2, 0, 0], head: [-0.5, 0], left: [1.0, 1.3, 3.0],
    right: [-1.0, 1.3, 3.0], footL: [0.6, 0.3, -0.8, 0.8], footR: [-0.6, 0.3, -1.0, 0.9], plant: 0 })],
  // Walks round on his knuckles with both feet off the ground.
  sweep: [at({ hip: [0, -0.4, -0.3], hipRot: [0.5, 0, 0], left: [0.9, 0.7, 1.3], right: [-0.9, 0.7, 1.3],
    spin: [0, -0.4, 0] }),
  at({ hip: [0, 0.1, -0.9], hipRot: [0.2, 0, 0], chest: [0.5, 0, 0], left: [0.6, 0.7, 0.6], right: [-0.6, 0.7, 0.6],
    footL: [0.5, 0.7, -2.0, 0.6], footR: [-0.5, 0.7, -2.0, 0.6], plant: 0, spin: [0, TURN * 0.82, 0] }),
  at({ hip: [0, -0.2, -0.5], spin: [0, TURN, 0] }), { through: true }],
});

const AIR = strikes(pose(LEGS, GUARD), {
  spike: [at({ ...LEGS, hip: [0, 0, 0], hipRot: [0, 0, 0], chest: [-0.35, 0, 0], left: [0.6, 5.2, -0.3],
    right: [-0.6, 5.2, -0.3] }),
  at({ ...LEGS, hip: [0, 0, 0], hipRot: [0.6, 0, 0], chest: [0.4, 0, 0], left: [0.5, 1.4, 3.1],
    right: [-0.5, 1.4, 3.1] }),
  at({ ...LEGS, hip: [0, 0, 0], hipRot: [0.8, 0, 0], chest: [0.5, 0, 0], left: [0.7, 0.2, 2.3],
    right: [-0.7, 0.2, 2.3] })],
  // Carries the plate up high, looks at it, and brings it down on the table.
  orderUp: [at({ ...LEGS, hip: [0, 0.2, 0], hipRot: [-0.1, -0.3, 0], chest: [-0.2, -0.4, 0], head: [-0.4, 0],
    right: [-0.9, 5.3, 0.2], left: [1.9, 2.6, 1.0] }),
  at({ ...LEGS, hip: [0, 0, 0.2], hipRot: [0.7, 0.1, 0], chest: [0.4, 0.3, 0], right: [-0.1, 1.0, 3.0],
    left: [2.4, 3.2, -0.5] }),
  at({ ...LEGS, hip: [0, -0.2, 0.1], hipRot: [0.8, 0.1, 0], chest: [0.5, 0.3, 0], right: [0.1, 0.1, 2.6],
    left: [2.4, 2.9, -0.7] })],
  // Belly first, arms out, no plan.
  fallingSlam: [at({ hip: [0, 0.1, 0], hipRot: [0.2, 0, 0], chest: [-0.1, 0, 0], left: [2.6, 4.0, 0.3],
    right: [-2.6, 4.0, 0.3] }),
  at({ hip: [0, 0.2, 0], hipRot: [1.4, 0, 0], chest: [0.05, 0, 0], head: [-1.0, 0], left: [2.6, 1.8, 2.0],
    right: [-2.6, 1.8, 2.0], footL: [0.8, 1.8, -1.2, 1.2], footR: [-0.8, 1.8, -1.3, 1.2] }), GROUND.groundSlam.follow,
  { landing: GROUND.groundSlam.hit }],
  spinKick: [at({ hip: [0, -0.2, 0], left: [1.4, 2.2, 1.0], right: [-1.4, 2.2, 1.0], spin: [0, -0.6, 0] }),
    at({ hip: [0, 0, 0], hipRot: [0.1, 0, 0], left: [3.2, 2.8, 0.2], right: [-3.2, 2.8, 0.2],
      spin: [0, TURN * 0.92, 0] }),
    at({ hip: [0, 0, 0], left: [3.0, 2.4, 0.2], right: [-3.0, 2.4, 0.2], spin: [0, TURN, 0] }), { through: true }],
  wallJab: [at({ chest: [0, -0.5, 0], right: [-1.9, 3.9, -0.5] }),
    at({ chest: [0.1, 0.4, 0], right: [-0.3, 2.6, 2.9] }),
    at({ chest: [0.1, 0.6, 0], right: [0.4, 2.0, 2.6] })],
  tearDown: [at({ left: [0.8, 4.4, 1.5], right: [-0.8, 4.4, 1.5] }),
    at({ hip: [0, -0.2, -0.7], hipRot: [0.3, 0, 0], chest: [0.4, 0, 0], left: [0.7, 1.4, 1.9],
      right: [-0.7, 1.4, 1.9] }),
    at({ hip: [0, -0.3, -0.6], chest: [0.6, 0, 0], left: [0.8, 0.4, 1.5], right: [-0.8, 0.4, 1.5] })],
});

export const ATTACKS = { ...GROUND, ...AIR, airJab: lifted(GROUND.jab, LEGS), airCross: lifted(GROUND.cross, LEGS),
  hoodSmash: GROUND.tenderize };
