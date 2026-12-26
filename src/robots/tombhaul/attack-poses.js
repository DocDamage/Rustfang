// Tombhaul hits like a delivery: up from the knees, all the weight behind it, and no thought for what is underneath.
import { pose } from '../pose.js';
import { lifted, strikes, TURN } from '../strikes.js';
import { AIR_LIST } from './air-attacks.js';
import { GUARD, reaching } from './guard.js';

const LEGS = { footL: [0.7, 0.5, 0.25, 0.3], footR: [-0.7, 0.4, -0.3, 0.7], plant: 0 };
const [L, R] = [[1.5, 1.5, 1.25], [-1.55, 1.35, 1.0]];
/** Fists as places in his own space, so that they end up where the other fellow is. */
const at = (fields) => reaching({ left: L, right: R, ...fields }, GUARD);
const STEP = { footL: [0.85, 0, 0.8, 0], footR: [-0.9, 0.03, -0.75, 0.4], plant: 0 };

const GROUND = strikes(GUARD, {
  // Pistons. The arm hardly bends; the shoulder does it.
  jab: [at({ hip: [0, -0.16, -0.25], chest: [0.24, 0.45, 0.05], left: [1.9, 1.8, 0.1] }),
    at({ hip: [0, -0.2, 0.15], hipRot: [0.22, -0.2, 0], chest: [0.22, -0.5, 0], left: [0.4, 2.0, 2.9] }),
    at({ hip: [0, -0.2, 0.1], hipRot: [0.2, -0.2, 0], chest: [0.22, -0.55, 0], left: [0.3, 1.8, 2.5] })],
  cross: [at({ hip: [0, -0.16, -0.25], chest: [0.24, -0.45, -0.05], right: [-1.9, 1.8, 0.1] }),
    at({ hip: [0, -0.2, 0.2], hipRot: [0.22, 0.2, 0], chest: [0.22, 0.55, 0], right: [-0.4, 2.0, 3.0] }),
    at({ hip: [0, -0.2, 0.1], hipRot: [0.2, 0.2, 0], chest: [0.22, 0.6, 0], right: [-0.3, 1.8, 2.6] })],
  // The wheel on the shoulder arrives before the fist does.
  hook: [at({ hip: [0, -0.2, -0.2], hipRot: [0.2, 0.4, 0], chest: [0.26, 0.7, 0.12], left: [2.3, 1.6, -0.6] }),
    at({ hip: [0, -0.24, 0.25], hipRot: [0.24, -0.35, 0], chest: [0.26, -0.45, -0.1], left: [0.9, 1.9, 2.6] }),
    at({ hip: [0, -0.24, 0.2], hipRot: [0.24, -0.5, 0], chest: [0.26, -0.8, -0.1], left: [-0.8, 1.7, 2.2] })],
  rushEnder: [at({ hip: [0, -0.36, -0.45], hipRot: [0.3, 0.5, 0], chest: [0.34, 0.5, 0.1], left: [1.2, 1.3, 0.9],
    right: [-1.7, 1.2, -0.2] }),
  at({ hip: [0, -0.3, 0.7], hipRot: [0.42, -0.7, -0.08], chest: [0.26, -0.55, -0.2], head: [-0.2, 0.8],
    left: [0.9, 1.5, 1.9], right: [-1.9, 1.5, -0.3], ...STEP }),
  at({ hip: [0, -0.35, 0.6], hipRot: [0.4, -0.85, -0.05], chest: [0.3, -0.6, -0.15], head: [-0.2, 0.8],
    left: [1.0, 1.3, 1.7], right: [-1.9, 1.4, -0.3], ...STEP })],
  straight: [at({ hip: [0, -0.1, -0.55], hipRot: [0.02, -0.3, 0], chest: [0.05, -0.6, -0.1],
    right: [-1.9, 2.5, -0.9] }),
    at({ hip: [0, -0.3, 0.45], hipRot: [0.4, 0.3, 0], chest: [0.26, 0.5, 0.05], right: [-0.3, 1.8, 3.4], ...STEP }),
    at({ hip: [0, -0.32, 0.35], hipRot: [0.4, 0.35, 0], chest: [0.3, 0.6, 0.05], right: [0.0, 1.3, 3.1], ...STEP })],
  haymaker: [at({ hip: [0, -0.4, -0.5], hipRot: [0.1, -0.8, 0], chest: [0.12, -0.8, -0.1], right: [-1.5, 2.2, -2.1],
    left: [1.3, 2.0, 1.4] }),
  at({ hip: [0, -0.3, 0.75], hipRot: [0.42, 0.5, 0], chest: [0.28, 0.6, 0.1], right: [-0.2, 2.1, 3.7],
    left: [1.9, 1.4, -0.4], ...STEP }),
  at({ hip: [0, -0.35, 0.65], hipRot: [0.42, 0.7, 0], chest: [0.32, 0.9, 0.1], right: [1.2, 1.7, 3.0],
    left: [1.9, 1.3, -0.6], ...STEP })],
  uppercut: [at({ hip: [0, -0.66, -0.05], hipRot: [0.5, 0, 0], chest: [0.4, -0.3, 0], head: [-0.5, 0],
    right: [-0.8, 0.5, 1.2], left: [1.4, 1.2, 1.2] }),
  at({ hip: [0, 0.18, 0.2], hipRot: [-0.05, 0.25, 0], chest: [-0.15, 0.3, 0], head: [-0.4, 0],
    right: [-0.5, 3.9, 2.2], left: [1.8, 1.4, 0.2] }),
  at({ hip: [0, 0.2, 0.05], hipRot: [-0.12, 0.3, 0], chest: [-0.3, 0.35, 0], head: [-0.4, 0],
    right: [-0.6, 4.7, 0.9], left: [1.8, 1.4, 0.0] })],
  // One fist to open the lid.
  guardBreak: [at({ hip: [0, -0.05, -0.3], chest: [0, 0.3, 0], left: [0.9, 4.2, 0.2] }),
    at({ hip: [0, -0.35, 0.35], hipRot: [0.36, 0, 0], chest: [0.36, -0.2, 0], left: [0.4, 1.7, 2.9] }),
    at({ hip: [0, -0.35, 0.3], hipRot: [0.36, 0, 0], chest: [0.4, -0.3, 0], left: [0.3, 0.9, 2.5] })],
  groundSlam: [at({ hip: [0, 0.1, -0.2], hipRot: [-0.12, 0, 0], chest: [-0.25, 0, 0], left: [0.7, 4.6, -0.2],
    right: [-0.7, 4.6, -0.2] }),
  at({ hip: [0, -0.75, 0.25], hipRot: [0.65, 0, 0], chest: [0.5, 0, 0], head: [-0.6, 0], left: [0.8, 0.5, 2.4],
    right: [-0.8, 0.5, 2.4], ...STEP }),
  at({ hip: [0, -0.7, 0.1], hipRot: [0.6, 0, 0], chest: [0.5, 0, 0], head: [-0.6, 0], left: [1.0, 0.5, 2.1],
    right: [-1.0, 0.5, 2.1], ...STEP })],
  lunge: [at({ hip: [0, -0.5, -0.4], hipRot: [0.4, 0, 0], chest: [0.35, 0, 0], left: [1.3, 1.2, 0.6],
    right: [-1.3, 1.2, 0.6] }),
  at({ hip: [0, -0.35, 0.9], hipRot: [0.8, 0, 0], chest: [0.15, 0, 0], head: [-0.7, 0], left: [1.6, 1.7, 1.6],
    right: [-1.6, 1.7, 1.6], ...STEP }),
  at({ hip: [0, -0.4, 0.7], hipRot: [0.7, 0, 0], chest: [0.2, 0, 0], head: [-0.6, 0], left: [1.6, 1.4, 1.4],
    right: [-1.6, 1.4, 1.4], ...STEP })],
  // Arms out, once round, wheels first.
  sweep: [at({ hip: [0, -0.45, 0], chest: [0.3, 0.6, 0], left: [2.4, 1.3, 0.2], right: [-2.1, 1.3, 0.6],
    spin: [0, -0.5, 0] }),
  at({ hip: [0, -0.55, 0], chest: [0.3, 0, 0], left: [2.9, 1.1, 0.6], right: [-2.9, 1.1, 0.6],
    footL: [1.0, 0, 0.2, 0], footR: [-1.0, 0, -0.2, 0], plant: 0, spin: [0, TURN * 0.86, 0] }),
  at({ hip: [0, -0.4, 0], left: [2.6, 1.3, 0.4], right: [-2.6, 1.3, 0.4], spin: [0, TURN, 0] }), { through: true }],

  // Both headstones over his head, and he looks up at them first, as if checking the spelling.
  coffin_crusher: [at({ hip: [0, 0.14, -0.35], hipRot: [-0.16, 0, 0], chest: [-0.32, 0, 0], head: [-0.4, 0],
    left: [0.45, 4.9, -0.7], right: [-0.45, 4.9, -0.7] }),
  at({ hip: [0, -0.6, 0.5], hipRot: [0.55, 0, 0], chest: [0.46, 0, 0], head: [-0.5, 0], left: [0.42, 1.0, 3.1],
    right: [-0.42, 1.0, 3.1], ...STEP }),
  at({ hip: [0, -0.66, 0.4], hipRot: [0.58, 0, 0], chest: [0.5, 0, 0], head: [-0.6, 0], left: [0.5, 0.5, 2.8],
    right: [-0.5, 0.5, 2.8], ...STEP })],
  roadkill: [at({ hip: [0, -0.4, -0.1], hipRot: [0.4, 0, 0], chest: [0.2, 0, 0], left: [1.7, 1.2, 1.7],
    right: [-1.7, 1.2, 1.7] }),
  at({ hip: [0, 0.12, -0.2], hipRot: [-0.14, 0, 0], chest: [-0.25, 0, 0], head: [-0.4, 0], left: [0.9, 4.7, 0.5],
    right: [-0.9, 4.7, 0.5] }),
  at({ hip: [0, -0.75, 0.3], hipRot: [0.6, 0, 0], chest: [0.5, 0, 0], head: [-0.4, 0], left: [0.8, 0.6, 2.6],
    right: [-0.8, 0.6, 2.6], ...STEP })],
  // Head down between the wheels, and walks into them.
  tire_grinder: [at({ hip: [0, -0.4, -0.2], hipRot: [0.5, 0, 0], chest: [0.4, 0, 0], left: [1.0, 1.0, 1.0],
    right: [-1.0, 1.0, 1.0] }),
  at({ hip: [0, -0.42, 0.45], hipRot: [0.72, 0, 0], chest: [0.42, 0, 0], head: [-0.4, 0], left: [0.95, 1.2, 1.7],
    right: [-0.95, 1.2, 1.7], elbowL: 1.5, elbowR: 1.5, ...STEP }),
  at({ hip: [0, -0.3, 0.2], hipRot: [0.45, 0, 0], chest: [0.3, 0, 0], left: [1.4, 1.4, 1.4],
    right: [-1.4, 1.4, 1.4] })],
  earthquake_stomp: [at({ hip: [0.18, 0.1, -0.15], hipRot: [-0.2, 0, 0.12], chest: [0.05, 0, 0], head: [0.2, 0],
    left: [2.1, 2.5, 0.2], right: [-2.1, 2.7, 0.2], footL: [0.8, 0, 0.1, 0], footR: [-0.7, 1.35, 0.75, -0.3],
    plant: 0 }),
  at({ hip: [-0.1, -0.5, 0.2], hipRot: [0.3, 0, -0.06], chest: [0.4, 0, 0], head: [0.1, 0], left: [2.2, 1.1, 0.6],
    right: [-2.2, 1.1, 0.6], footL: [0.9, 0, -0.35, 0], footR: [-0.8, 0, 0.95, 0], plant: 0 }),
  at({ hip: [-0.1, -0.42, 0.15], hipRot: [0.26, 0, -0.05], chest: [0.36, 0, 0], left: [2.0, 1.2, 0.7],
    right: [-2.0, 1.2, 0.7], footL: [0.9, 0, -0.35, 0], footR: [-0.8, 0, 0.95, 0], plant: 0 })],
  // Shoulder, and while they are still thinking about the shoulder, the fist.
  big_finish: [at({ hip: [0, -0.5, -0.65], hipRot: [0.2, 0.9, 0], chest: [0.2, 0.8, 0.1], head: [0, -0.8],
    left: [1.4, 1.2, 0.3], right: [-1.2, 1.7, 1.3] }),
  at({ hip: [0, -0.2, 0.95], hipRot: [0.35, 0.5, 0], chest: [0.15, 0.75, 0.1], head: [-0.2, -0.4],
    right: [-0.2, 2.3, 4.0], left: [2.1, 1.6, -0.7], jetR: 1.2, ...STEP }),
  at({ hip: [0, -0.25, 0.85], hipRot: [0.3, 0.7, 0], chest: [0.15, 0.95, 0.1], head: [-0.3, -0.4],
    right: [0.6, 2.7, 3.6], left: [2.1, 1.5, -0.8], ...STEP })],
});

const AIR = strikes(pose(LEGS, GUARD), AIR_LIST(at, LEGS, GROUND));

export const ATTACKS = { ...GROUND, ...AIR, airJab: lifted(GROUND.jab, LEGS), airCross: lifted(GROUND.cross, LEGS),
  hoodSmash: GROUND.coffin_crusher };
