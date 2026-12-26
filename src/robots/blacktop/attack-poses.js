// Blacktop hits once, from close by, and goes back to standing there. Nothing swings further than it has to.
import { pose } from '../pose.js';
import { lifted, strikes, TURN } from '../strikes.js';
import { AIR_LIST } from './air-attacks.js';
import { GUARD, reaching } from './guard.js';

const LEGS = { footL: [0.32, 0.55, 0.35, 0.2], footR: [-0.32, 0.3, -0.35, 0.6], plant: 0 };
const [L, R] = [[0.72, 2.6, 0.7], [-0.5, 2.7, 0.8]];
/** Hands as places in his own space, so that they end up where the other fellow is. */
const at = (fields) => reaching({ left: L, right: R, ...fields }, GUARD);
const STEP = { footL: [0.36, 0, 1.0, 0], footR: [-0.38, 0.03, -0.8, 0.45], plant: 0 };
const WIDE = { footL: [0.62, 0, 0.7, 0], footR: [-0.6, 0, -0.7, 0], plant: 0 };

const GROUND = strikes(GUARD, {
  // The back of the hand that was on the scabbard.
  jab: [at({ hipRot: [0.08, -0.5, 0], chest: [0.08, -0.3, 0], left: [0.2, 2.9, 0.7] }),
    at({ hip: [0, -0.26, 0.15], hipRot: [0.1, -0.7, 0], chest: [0.06, -0.3, 0], left: [0.3, 3.25, 2.05] }),
    at({ hip: [0, -0.26, 0.1], hipRot: [0.1, -0.65, 0], chest: [0.06, -0.25, 0], left: [0.6, 3.15, 1.75] })],
  // A palm, straight up the middle.
  cross: [at({ hipRot: [0.08, -0.6, 0], chest: [0.08, -0.4, 0], right: [-0.7, 2.7, 0.0] }),
    at({ hip: [0, -0.28, 0.25], hipRot: [0.12, 0.1, 0], chest: [0.08, 0.5, 0], right: [-0.12, 3.3, 2.15] }),
    at({ hip: [0, -0.28, 0.18], hipRot: [0.12, 0.05, 0], chest: [0.08, 0.4, 0], right: [-0.1, 3.15, 1.8] })],
  // Elbow, with the door behind it.
  hook: [at({ hipRot: [0.06, 0.1, 0], chest: [0.1, 0.5, 0], left: [1.0, 3.0, -0.1], elbowL: 1.3 }),
    at({ hip: [0, -0.28, 0.35], hipRot: [0.12, -0.7, 0], chest: [0.12, -0.6, 0], left: [-0.1, 3.4, 1.15],
      elbowL: 1.5 }),
    at({ hip: [0, -0.28, 0.3], hipRot: [0.12, -0.8, 0], chest: [0.12, -0.7, 0], left: [-0.45, 3.3, 0.95],
      elbowL: 1.4 })],
  // Turns his back, and the heel is already there.
  rushEnder: [at({ hip: [0, -0.35, 0], chest: [0.2, 0.4, 0], spin: [0, -0.35, 0] }),
    at({ hip: [0, -0.1, 0.1], hipRot: [-0.35, 0, -0.1], chest: [-0.1, 0, 0], head: [0.25, 0], left: [0.9, 2.5, -0.4],
      right: [-0.9, 2.7, -0.3], footL: [0.1, 2.5, 2.05, -1.2], footR: [-0.15, 0, -0.1, 0], plant: 0,
      spin: [0, TURN * 0.98, 0] }),
    at({ hip: [0, -0.2, 0.1], hipRot: [-0.15, 0, 0], footL: [0.2, 1.4, 1.5, -0.9], footR: [-0.15, 0, -0.1, 0],
      plant: 0, spin: [0, TURN, 0] }), { through: true }],
  straight: [at({ hip: [0, -0.3, -0.3], hipRot: [0.0, -0.85, 0], chest: [0.05, -0.5, 0], right: [-0.7, 2.8, -0.55],
    left: [0.45, 3.1, 1.2] }),
  at({ hip: [0, -0.4, 0.5], hipRot: [0.2, 0.25, 0], chest: [0.12, 0.55, 0], right: [-0.1, 3.0, 2.6],
    left: [0.9, 2.4, -0.1], ...STEP }),
  at({ hip: [0, -0.4, 0.4], hipRot: [0.18, 0.2, 0], chest: [0.1, 0.5, 0], right: [-0.1, 3.15, 2.2],
    left: [0.9, 2.4, -0.1], ...STEP })],
  // The pipe against the breastplate, a pause, and the trigger.
  haymaker: [at({ hip: [0, -0.42, -0.35], hipRot: [0.0, -1.0, 0], chest: [0.0, -0.6, 0], head: [0, 1.2],
    right: [-0.75, 2.6, -0.95], left: [0.5, 3.2, 1.4] }),
  at({ hip: [0, -0.45, 0.65], hipRot: [0.24, 0.3, 0], chest: [0.14, 0.6, 0], right: [-0.05, 2.95, 2.9],
    left: [0.95, 2.35, -0.3], ...STEP }),
  at({ hip: [0, -0.35, 0.35], hipRot: [0.02, 0.3, 0], chest: [-0.1, 0.4, 0], right: [-0.35, 3.75, 1.9],
    left: [0.95, 2.35, -0.3], ...STEP })],
  uppercut: [at({ hip: [0, -0.7, 0], hipRot: [0.3, -0.4, 0], chest: [0.3, -0.3, 0], right: [-0.4, 1.7, 0.7] }),
    at({ hip: [0, 0.02, 0.25], hipRot: [-0.05, 0.15, 0], chest: [-0.1, 0.35, 0], head: [-0.25, 0],
      right: [-0.15, 4.2, 1.55] }),
    at({ hip: [0, 0.05, 0.15], hipRot: [-0.1, 0.2, 0], chest: [-0.2, 0.35, 0], head: [-0.25, 0],
      right: [-0.2, 4.9, 0.8] })],
  // The scabbard, end first, into whatever they are hiding behind.
  guardBreak: [at({ hip: [0, -0.35, -0.2], hipRot: [0.1, 0.2, 0], chest: [0.1, 0.2, 0], left: [0.8, 2.3, -0.3] }),
    at({ hip: [0, -0.42, 0.5], hipRot: [0.22, -0.5, 0], chest: [0.14, -0.35, 0], left: [0.2, 2.6, 2.3], ...STEP }),
    at({ hip: [0, -0.4, 0.4], hipRot: [0.2, -0.45, 0], chest: [0.14, -0.35, 0], left: [0.25, 2.5, 1.95], ...STEP })],
  // One knee, one palm, both barrels into the road.
  groundSlam: [at({ hip: [0, 0.02, -0.1], hipRot: [-0.05, 0, 0], chest: [-0.12, 0, 0], left: [0.6, 4.4, 0.2],
    right: [-0.6, 4.4, 0.2] }),
  at({ hip: [0, -1.05, 0.2], hipRot: [0.5, 0, 0], chest: [0.35, 0, 0], head: [-0.4, 0], left: [0.45, 0.6, 1.5],
    right: [-0.45, 0.6, 1.5], footL: [0.42, 0, 0.75, 0], footR: [-0.42, 0.05, -0.75, 0.7], plant: 0 }),
  at({ hip: [0, -0.95, 0.1], hipRot: [0.42, 0, 0], chest: [0.3, 0, 0], head: [-0.4, 0], left: [0.6, 1.1, 1.3],
    right: [-0.6, 1.1, 1.3], footL: [0.42, 0, 0.75, 0], footR: [-0.42, 0.05, -0.75, 0.7], plant: 0 })],
  lunge: [at({ hip: [0, -0.6, -0.2], hipRot: [0.3, -0.7, 0], chest: [0.15, -0.3, 0], left: [0.6, 2.2, 0.1] }),
    at({ hip: [0, -0.7, 0.75], hipRot: [0.42, -0.6, 0], chest: [0.1, -0.35, 0], head: [-0.4, 0.8],
      left: [0.35, 2.3, 2.7], right: [-0.8, 2.0, -0.6], footL: [0.3, 0, 1.4, 0], footR: [-0.3, 0.05, -1.2, 0.6],
      plant: 0 }),
    at({ hip: [0, -0.65, 0.65], hipRot: [0.36, -0.55, 0], left: [0.5, 2.3, 2.2], right: [-0.8, 2.0, -0.4],
      footL: [0.3, 0, 1.4, 0], footR: [-0.3, 0.05, -1.2, 0.6], plant: 0 })],
  // Down on one hand and round, heel along the road.
  sweep: [at({ hip: [0, -1.0, 0], hipRot: [0.2, 0, 0], chest: [0.3, 0.3, 0], left: [0.9, 0.7, 0.4],
    right: [-0.8, 2.2, -0.2], spin: [0, -0.5, 0] }),
  at({ hip: [0, -1.25, -0.1], hipRot: [0.1, 0, 0.1], chest: [0.4, 0, 0], left: [0.9, 0.5, -0.1],
    right: [-1.1, 2.0, -0.2], footL: [0.4, 0, 0.1, 0], footR: [-0.2, 0.1, 1.9, -0.3], plant: 0,
    spin: [0, TURN * 0.86, 0] }),
  at({ hip: [0, -0.7, 0], hipRot: [0.2, 0, 0], left: [0.8, 1.6, 0.4], footR: [-0.6, 0, -0.7, 0], plant: 0,
    spin: [0, TURN, 0] }), { through: true }],

  // Both forearms up, level, side by side. Then a great deal of noise.
  double_barrel: [at({ hip: [0, -0.35, -0.15], hipRot: [0.02, 0, 0], chest: [0.02, 0, 0], head: [0, 0],
    left: [0.42, 3.05, 1.25], right: [-0.42, 3.05, 1.25], elbowL: 0.6, elbowR: 0.6, ...WIDE }),
  at({ hip: [0, -0.42, 0.3], hipRot: [0.14, 0, 0], chest: [0.1, 0, 0], head: [-0.05, 0], left: [0.3, 3.15, 2.05],
    right: [-0.3, 3.15, 2.05], elbowL: 0.35, elbowR: 0.35, ...WIDE }),
  at({ hip: [0, -0.3, -0.35], hipRot: [-0.16, 0, 0], chest: [-0.22, 0, 0], head: [0.2, 0], left: [0.75, 4.1, 1.05],
    right: [-0.75, 4.1, 1.05], elbowL: 0.9, elbowR: 0.9, ...WIDE })],
  // Off the scabbard with one hand, under the ribs with the other.
  counterpunch: [at({ hip: [0.1, -0.5, -0.1], hipRot: [0.12, -0.9, 0.05], chest: [0.1, -0.5, 0], head: [0, 1.1],
    left: [0.15, 3.4, 1.1], right: [-0.7, 2.4, -0.5], elbowL: 1.2 }),
  at({ hip: [0, -0.42, 0.7], hipRot: [0.2, 0.35, 0], chest: [0.08, 0.7, 0], head: [-0.05, -0.6],
    left: [1.0, 2.6, -0.4], right: [0.0, 3.1, 2.9], ...STEP }),
  at({ hip: [0, -0.4, 0.6], hipRot: [0.14, 0.4, 0], chest: [0.02, 0.6, 0], left: [1.0, 2.5, -0.4],
    right: [-0.2, 3.5, 2.4], ...STEP })],
  // A step in, and the whole hood.
  engine_block: [at({ hip: [0, -0.5, -0.45], hipRot: [0.26, -0.5, 0], chest: [0.2, -0.2, 0], left: [0.75, 2.3, 0.2],
    right: [-0.75, 2.3, -0.2] }),
  at({ hip: [0, -0.35, 0.85], hipRot: [0.22, 0.1, 0], chest: [-0.12, 0, 0], head: [-0.05, 0], left: [1.0, 2.3, -0.35],
    right: [-1.0, 2.3, -0.35], elbowL: 0.9, elbowR: 0.9, ...STEP }),
  at({ hip: [0, -0.35, 0.65], hipRot: [0.12, 0.05, 0], chest: [-0.08, 0, 0], left: [0.95, 2.3, -0.2],
    right: [-0.95, 2.3, -0.2], elbowL: 0.9, elbowR: 0.9, ...STEP })],
  // Drops under the line of the headlights.
  low_blow: [at({ hip: [0, -0.85, -0.1], hipRot: [0.35, -0.6, 0], chest: [0.2, -0.3, 0], right: [-0.7, 1.5, -0.3],
    left: [0.6, 2.2, 0.9] }),
  at({ hip: [0, -1.1, 0.55], hipRot: [0.5, 0.2, 0], chest: [0.25, 0.4, 0], head: [-0.55, 0], right: [-0.1, 1.15, 2.55],
    left: [0.8, 2.3, 0.0], footL: [0.42, 0, 1.15, 0], footR: [-0.4, 0.05, -0.95, 0.7], plant: 0 }),
  at({ hip: [0, -1.0, 0.45], hipRot: [0.42, 0.2, 0], chest: [0.22, 0.3, 0], head: [-0.5, 0], right: [0.2, 1.4, 2.1],
    left: [0.8, 2.3, 0.0], footL: [0.42, 0, 1.15, 0], footR: [-0.4, 0.05, -0.95, 0.7], plant: 0 })],
  // Turns his forearms round and opens the shutters.
  hot_exhaust: [at({ hip: [0, -0.35, 0], hipRot: [0.05, -0.3, 0], chest: [0.12, -0.2, 0], left: [0.4, 3.0, 0.75],
    right: [-0.4, 3.0, 0.75], elbowL: 1.4, elbowR: 1.4 }),
  at({ hip: [0, -0.45, 0.1], hipRot: [0.02, 0, 0], chest: [-0.05, 0, 0], left: [0.7, 2.75, 1.75],
    right: [-0.7, 2.75, 1.75], elbowL: 1.1, elbowR: 1.1, ...WIDE }),
  at({ hip: [0, -0.35, -0.1], hipRot: [-0.04, 0, 0], left: [0.85, 2.7, 1.3], right: [-0.85, 2.7, 1.3],
    elbowL: 1.1, elbowR: 1.1, ...WIDE })],
});

const AIR = strikes(pose(LEGS, GUARD), AIR_LIST(at, LEGS, GROUND));

export const ATTACKS = { ...GROUND, ...AIR, airJab: lifted(GROUND.jab, LEGS), airCross: lifted(GROUND.cross, LEGS),
  hoodSmash: GROUND.double_barrel };
