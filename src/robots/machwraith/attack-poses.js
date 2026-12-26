// Machwraith throws everything from the burners: the turbine fires first and he goes along with it.
import { pose } from '../pose.js';
import { lifted, strikes, TURN } from '../strikes.js';
import { AIR_LIST } from './air-attacks.js';
import { GUARD, reaching } from './guard.js';

const LEGS = { footL: [0.22, 0.95, 0.45, 0.1], footR: [-0.22, 0.45, -0.75, 0.9], plant: 0 };
const [L, R] = [[0.55, 3.0, 1.35], [-0.95, 2.5, 0.42]];
/** Wrists as places in his own space. The spear runs on past the right one. */
const at = (fields) => reaching({ left: L, right: R, ...fields }, GUARD);
const STEP = { footL: [0.24, 0, 1.15, 0], footR: [-0.26, 0.06, -1.2, 0.6], plant: 0 };
const CROSS = { footL: [0.24, 0.06, -1.15, 0.6], footR: [-0.26, 0, 1.15, 0], plant: 0 };

const GROUND = strikes(GUARD, {
  // Flicks, with a puff of the wrist burner behind each.
  jab: [at({ chest: [0.08, 0.5, 0], left: [0.9, 3.1, 0.2], elbowL: 0.8 }),
    at({ hip: [0, -0.26, 0.22], hipRot: [0.16, -0.1, 0], chest: [0.12, -0.35, 0], left: [0.2, 3.1, 2.15], jetL: 1 }),
    at({ hip: [0, -0.26, 0.16], chest: [0.12, -0.2, 0], left: [0.3, 3.0, 1.8] })],
  cross: [at({ chest: [0.08, -0.3, 0], right: [-1.0, 2.8, -0.35] }),
    at({ hip: [0, -0.32, 0.3], hipRot: [0.2, 0.5, 0], chest: [0.12, 0.45, 0], right: [-0.35, 2.95, 1.75],
      left: [1.2, 2.8, 0.1], jetR: 1 }),
    at({ hip: [0, -0.3, 0.25], chest: [0.12, 0.5, 0], right: [-0.3, 2.8, 1.5], left: [1.2, 2.7, 0.1] })],
  // The butt of the spear comes round, and then he is somehow behind his own elbow.
  hook: [at({ hipRot: [0.12, 0.7, 0], chest: [0.12, 0.7, 0.06], left: [1.6, 3.0, 0.1] }),
    at({ hip: [0, -0.34, 0.3], hipRot: [0.18, -0.4, 0], chest: [0.16, -0.5, -0.06], left: [0.1, 3.0, 1.95], jetL: 1 }),
    at({ hip: [0, -0.34, 0.24], hipRot: [0.18, -0.6, 0], chest: [0.16, -0.75, 0], left: [-0.8, 2.8, 1.5] })],
  // Once round on one heel with the spear out: the whole of it is an edge.
  rushEnder: [at({ hip: [0, -0.4, -0.1], chest: [0.16, -0.7, 0], right: [-1.7, 2.7, -0.3], spin: [0, -0.7, 0] }),
    at({ hip: [0, -0.3, 0.35], hipRot: [0.14, 0.2, 0], chest: [0.1, 0.3, 0], right: [-1.95, 2.9, 0.9],
      left: [1.5, 3.0, -0.4], spin: [0, TURN * 0.94, 0], jetR: 1 }),
    at({ hip: [0, -0.3, 0.3], right: [-1.8, 2.7, 0.7], left: [1.5, 2.9, -0.4], spin: [0, TURN, 0] }),
      { through: true }],
  // A thrust. Back foot, hip, shoulder, two metres of steel.
  straight: [at({ hip: [0, -0.45, -0.4], hipRot: [0.06, 0.8, 0], chest: [0.02, 0.35, 0], right: [-0.8, 2.75, -0.7],
    left: [0.5, 3.1, 1.3], elbowR: 0.7 }),
  at({ hip: [0, -0.6, 0.6], hipRot: [0.3, 0.55, 0], chest: [0.12, 0.4, 0], head: [-0.2, -0.2],
    right: [-0.45, 2.85, 2.2], left: [1.3, 2.4, -0.8], jetR: 1, ...CROSS }),
  at({ hip: [0, -0.55, 0.5], hipRot: [0.28, 0.6, 0], chest: [0.12, 0.45, 0], right: [-0.45, 2.7, 1.9],
    left: [1.3, 2.3, -0.8], ...CROSS })],
  haymaker: [at({ hip: [0, -0.7, -0.45], hipRot: [0.2, -0.9, 0], chest: [0.12, -0.8, 0], right: [-1.4, 3.3, -1.0],
    left: [0.6, 2.7, 1.2], jetR: 0.6 }),
  at({ hip: [0, -0.5, 0.85], hipRot: [0.26, 0.7, 0], chest: [0.16, 0.7, 0], right: [-0.2, 2.9, 2.5],
    left: [1.6, 2.6, -0.7], jetL: 1.3, jetR: 1.3, ...CROSS }),
  at({ hip: [0, -0.5, 0.75], hipRot: [0.26, 1.0, 0], chest: [0.16, 1.0, 0], right: [0.9, 2.7, 1.9],
    left: [1.6, 2.5, -0.9], ...CROSS })],
  uppercut: [at({ hip: [0, -1.0, 0], hipRot: [0.45, 0.2, 0], chest: [0.35, 0.3, 0], head: [-0.4, 0],
    left: [0.7, 1.1, 0.7], right: [-1.1, 1.9, -0.4] }),
  at({ hip: [0, 0.2, 0.35], hipRot: [-0.1, -0.2, 0], chest: [-0.2, -0.3, 0], head: [-0.35, 0], left: [0.3, 4.9, 0.9],
    right: [-1.2, 2.5, -0.7], footL: [0.22, 0.9, 0.7, 0], footR: [-0.24, 0.02, -0.2, 0.7], plant: 0, jetL: 1.2,
    jetR: 0.8 }),
  at({ hip: [0, 0.22, 0.25], chest: [-0.28, -0.35, 0], head: [-0.4, 0], left: [0.4, 5.1, 0.3], right: [-1.2, 2.5, -0.7],
    footL: [0.22, 0.6, 0.5, 0.2], footR: [-0.24, 0.02, -0.2, 0.7], plant: 0 })],
  guardBreak: [at({ hip: [0, -0.1, -0.2], chest: [-0.15, -0.4, 0], right: [-1.0, 4.5, -0.3] }),
    at({ hip: [0, -0.5, 0.45], hipRot: [0.34, 0.3, 0], chest: [0.32, 0.3, 0], right: [-0.45, 2.2, 1.9], jetR: 0.8 }),
    at({ hip: [0, -0.6, 0.4], hipRot: [0.36, 0.3, 0], chest: [0.4, 0.35, 0], right: [-0.4, 1.8, 1.7] })],
  // Up on one burner, and down on the point.
  groundSlam: [at({ hip: [0, 0.35, 0], hipRot: [-0.1, 0, 0], chest: [-0.3, 0, 0], left: [0.2, 4.6, 0.5],
    right: [-0.5, 4.8, 0.3], footL: [0.24, 1.1, 0.4, 0.2], footR: [-0.24, 0.5, -0.4, 0.9], plant: 0, jetL: 1,
      jetR: 1 }),
  at({ hip: [0, -1.1, 0.3], hipRot: [0.6, 0, 0], chest: [0.45, 0, 0], head: [-0.6, 0], left: [0.4, 1.6, 1.3],
    right: [-0.4, 1.95, 1.35], ...STEP }),
  at({ hip: [0, -1.0, 0.15], hipRot: [0.55, 0, 0], chest: [0.45, 0, 0], head: [-0.6, 0], left: [0.9, 1.8, 1.0],
    right: [-0.5, 1.95, 1.2], ...STEP })],
  lunge: [at({ hip: [0, -0.7, -0.2], hipRot: [0.5, 0.4, 0], chest: [0.2, 0, 0], right: [-0.8, 2.4, -0.3] }),
    at({ hip: [0, -0.85, 0.85], hipRot: [0.62, 0.4, 0], chest: [0.1, 0.2, 0], head: [-0.6, 0],
      right: [-0.45, 2.45, 2.4],
      left: [1.0, 1.9, -0.7], jetL: 1, jetR: 1, ...CROSS }),
    at({ hip: [0, -0.75, 0.7], hipRot: [0.5, 0.4, 0], chest: [0.12, 0.2, 0], right: [-0.45, 2.4, 2.0],
      left: [1.0, 1.9, -0.6], ...CROSS })],
  // Reaping stroke at the ankles.
  sweep: [at({ hip: [0, -1.1, 0], hipRot: [0.35, 0, 0], chest: [0.3, -0.6, 0], right: [-1.5, 1.7, -0.5],
    left: [0.9, 1.7, 0.7], spin: [0, -0.7, 0] }),
  at({ hip: [0, -1.2, 0], hipRot: [0.35, 0, -0.08], chest: [0.3, 0.2, 0], right: [-1.6, 1.35, 1.0],
    left: [1.1, 1.5, -0.6], spin: [0, TURN * 0.8, 0], footL: [0.3, 0, 0.2, 0], footR: [-0.95, 0.05, -0.8, 0.2],
    plant: 0, jetR: 1 }),
  at({ hip: [0, -0.9, 0], hipRot: [0.3, 0, 0], right: [-1.5, 1.6, 0.8], spin: [0, TURN, 0] }), { through: true }],

  // Everybody can see where it is going. That has never been the difficulty.
  jet_fist: [at({ hip: [0, -0.62, -0.7], hipRot: [0.16, 0.75, 0], chest: [0.05, 0.75, 0], head: [-0.1, -0.9],
    left: [0.95, 2.9, -1.25], right: [-0.8, 2.6, 0.7], elbowL: 0.9, jetL: 1.4 }),
  at({ hip: [0, -0.5, 0.95], hipRot: [0.42, -0.35, 0], chest: [0.12, -0.45, 0], head: [-0.3, 0.6],
    left: [0.15, 2.95, 2.9], right: [-1.2, 2.5, -0.7], jetL: 1.6, jetR: 1, ...STEP }),
  at({ hip: [0, -0.5, 0.85], hipRot: [0.4, -0.5, 0], chest: [0.16, -0.6, 0], head: [-0.2, 0.7],
    left: [-0.1, 2.8, 2.6], right: [-1.2, 2.4, -0.7], jetL: 0.5, ...STEP })],
  machwraith_kick: [at({ hip: [0, -0.95, -0.2], hipRot: [0.5, 0, 0], chest: [0.3, 0, 0], left: [1.1, 2.0, -0.5],
    right: [-1.1, 2.2, -0.5], jetL: 0.8, jetR: 0.8 }),
  at({ hip: [0, 0.25, 0.4], hipRot: [-0.75, 0.3, 0], chest: [0.35, 0.1, 0], head: [0.3, -0.2], left: [1.3, 3.0, -0.4],
    right: [-1.3, 2.9, -0.4], footL: [0.2, 1.0, 0.3, 0.6], footR: [-0.12, 2.2, 2.15, -0.9], plant: 0, jetL: 1.5,
    jetR: 1.5 }),
  at({ hip: [0, 0.0, 0.3], hipRot: [-0.3, 0.2, 0], chest: [0.2, 0, 0], left: [1.4, 3.1, 0.1], right: [-1.4, 3.1, 0.1],
    footL: [0.24, 0.3, 0.1, 0.2], footR: [-0.2, 0.9, 1.4, -0.3], plant: 0, jetL: 0.8, jetR: 0.8 })],
  // Bent right over, both pods level with your face, and round he goes.
  exhaust_sweep: [at({ hip: [0, -0.7, 0], hipRot: [0.65, 0.4, 0], chest: [0.4, 0.4, 0], head: [-0.6, -0.6],
    left: [0.9, 1.7, 0.9], right: [-0.9, 2.0, 0.6], spin: [0, -0.8, 0], jetL: 0.6, jetR: 0.6 }),
  at({ hip: [0, -0.75, 0], hipRot: [0.85, 0, 0], chest: [0.5, 0, 0], head: [-0.8, 0], left: [1.3, 1.7, 0.6],
    right: [-1.2, 1.95, 0.6], spin: [0, TURN * 1.1, 0], jetL: 1.8, jetR: 1.8, footL: [0.45, 0, 0.35, 0],
    footR: [-0.45, 0, -0.35, 0], plant: 0 }),
  at({ hip: [0, -0.85, 0.1], hipRot: [0.6, 0, 0], chest: [0.4, 0, 0], head: [0.1, 0.3], left: [0.9, 1.3, 0.9],
    right: [-0.9, 1.9, 0.6], spin: [0, TURN, 0], footL: [0.45, 0, 0.35, 0], footR: [-0.45, 0, -0.35, 0], plant: 0 }),
  { through: true }],
  sonic_dash: [at({ hip: [0, -1.0, -0.4], hipRot: [0.7, 0.2, 0], chest: [0.2, 0, 0], head: [-0.7, 0],
    left: [0.6, 1.4, 0.8], right: [-0.7, 2.2, -0.3], ...CROSS, jetL: 0.7, jetR: 0.7 }),
  at({ hip: [0, -0.7, 0.6], hipRot: [1.05, 0, 0], chest: [0.1, 0, 0], head: [-0.95, 0], left: [0.55, 2.4, -0.4],
    right: [-0.45, 2.7, 2.5], footL: [0.2, 0.5, -1.1, 1.2], footR: [-0.2, 0.7, -1.5, 1.3], plant: 0, jetL: 1.7,
    jetR: 1.7 }),
  at({ hip: [0, -0.7, -0.2], hipRot: [-0.1, 0.5, 0], chest: [0.2, 0.2, 0], left: [1.4, 2.9, 0.4],
    right: [-1.4, 2.6, 0.2], ...STEP })],
  skyhook: [at({ hip: [0, -0.9, 0.1], hipRot: [0.5, 0.2, 0], chest: [0.3, 0.2, 0], head: [-0.5, 0],
    left: [0.7, 1.5, 1.4], right: [-1.0, 2.1, -0.4], jetL: 0.6, jetR: 0.6 }),
  at({ hip: [0, 0.1, 0.1], hipRot: [-0.05, 0, 0], chest: [-0.12, -0.1, 0], head: [-0.5, 0], left: [0.35, 4.7, 1.2],
    right: [-1.2, 2.5, -0.5], ...LEGS, jetL: 1.7, jetR: 1.7 }),
  at({ hip: [0, 0, 0.1], hipRot: [0.4, -0.2, 0], chest: [0.3, -0.3, 0], head: [0.1, 0], left: [0.2, 1.9, 1.9],
    right: [-1.3, 3.0, -0.4], ...LEGS, jetL: 0.8, jetR: 0.8 })],
});

const AIR = strikes(pose(LEGS, GUARD), AIR_LIST(at, LEGS, GROUND));

export const ATTACKS = { ...GROUND, ...AIR, airJab: lifted(GROUND.jab, LEGS), airCross: lifted(GROUND.cross, LEGS),
  hoodSmash: GROUND.groundSlam };
