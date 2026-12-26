// Skidrift never puts his weight behind anything. He puts an edge in front of it, and leaves before it is over.
import { pose } from '../pose.js';
import { lifted, strikes, TURN } from '../strikes.js';
import { AIR_LIST } from './air-attacks.js';
import { GUARD, reaching } from './guard.js';

const LEGS = { footL: [0.2, 0.9, 0.35, 0.3], footR: [-0.22, 0.25, -0.5, 0.9], plant: 0 };
const [L, R] = [[0.75, 2.5, 1.2], [-1.0, 2.2, 0.1]];
const at = (fields) => reaching({ left: L, right: R, ...fields }, GUARD);
const STEP = { footL: [0.24, 0, 1.15, -0.1], footR: [-0.24, 0.06, -1.05, 0.6], plant: 0 };
const CROSS = { footL: [0.26, 0.06, -1.0, 0.6], footR: [-0.24, 0, 1.1, -0.1], plant: 0 };
const LOW = { footL: [0.5, 0, 1.0, 0], footR: [-0.45, 0.06, -1.15, 0.6], plant: 0 };

const GROUND = strikes(GUARD, {
  // From the wrist. The rest of him is looking somewhere else.
  jab: [at({ hipRot: [0.12, -0.7, 0], chest: [0.1, 0.5, 0], left: [0.9, 2.9, 0.3] }),
    at({ hip: [0, -0.3, 0.25], hipRot: [0.18, -0.9, 0], chest: [0.1, -0.3, 0], head: [0, 1.0], left: [0.15, 3.0, 2.1],
      right: [-0.8, 2.3, -0.8] }),
    at({ hip: [0, -0.3, 0.2], hipRot: [0.18, -0.9, 0], chest: [0.1, -0.5, 0], head: [0, 1.0], left: [-0.5, 2.7, 1.8],
      right: [-0.8, 2.3, -0.8] })],
  cross: [at({ hipRot: [0.12, -0.5, 0], chest: [0.1, -0.7, 0.1], right: [-1.5, 3.4, -0.6] }),
    at({ hip: [0, -0.35, 0.3], hipRot: [0.2, 0.3, 0], chest: [0.16, 0.5, -0.1], right: [-0.1, 2.5, 2.2],
      left: [1.0, 2.3, -0.4] }),
    at({ hip: [0, -0.4, 0.25], hipRot: [0.2, 0.4, 0], chest: [0.2, 0.9, -0.15], right: [1.0, 1.7, 1.6],
      left: [1.0, 2.3, -0.6] })],
  hook: [at({ hip: [0, -0.35, -0.05], chest: [0.14, 0.9, 0], left: [1.7, 1.8, -0.7] }),
    at({ hip: [0, -0.3, 0.3], hipRot: [0.12, -0.4, 0], chest: [0.05, -0.2, 0], left: [0.4, 2.7, 2.1] }),
    at({ hip: [0, -0.2, 0.2], hipRot: [0.05, -0.6, 0], chest: [-0.05, -0.8, 0], left: [-0.9, 3.7, 1.0] })],
  // Both at once, crossed, and out of the bottom of it.
  rushEnder: [at({ hip: [0, -0.45, -0.3], hipRot: [0.3, 0, 0], chest: [0.3, 0, 0], left: [-0.5, 2.9, 0.9],
    right: [0.5, 2.7, 0.95] }),
  at({ hip: [0, -0.5, 0.65], hipRot: [0.4, 0, 0], chest: [0.1, 0, 0], head: [-0.4, 0], left: [1.4, 2.4, 1.6],
    right: [-1.4, 2.4, 1.6], jetL: 1, jetR: 1, ...STEP }),
  at({ hip: [0, -0.5, 0.6], hipRot: [0.4, 0, 0], chest: [0.05, 0, 0], head: [-0.4, 0], left: [1.9, 2.0, -0.4],
    right: [-1.9, 2.0, -0.4], ...STEP })],
  straight: [at({ hip: [0, -0.55, -0.4], hipRot: [0.2, -0.9, 0], chest: [0.1, -0.5, 0], head: [0, 1.2],
    right: [-1.2, 2.4, -1.4], left: [0.3, 2.8, 1.5] }),
  at({ hip: [0, -0.6, 0.6], hipRot: [0.45, 0.5, 0], chest: [0.1, 0.5, 0], head: [-0.3, -0.8], right: [-0.15, 2.5, 2.6],
    left: [0.9, 2.3, -0.9], ...CROSS }),
  at({ hip: [0, -0.6, 0.55], hipRot: [0.45, 0.6, 0], chest: [0.1, 0.6, 0], head: [-0.3, -0.8], right: [0.1, 2.3, 2.4],
    left: [0.9, 2.3, -0.9], ...CROSS })],
  haymaker: [at({ hip: [0, -0.7, -0.3], hipRot: [0.25, -1.0, 0], chest: [0.1, -0.7, 0], head: [0, 1.2],
    right: [-1.3, 1.6, -1.2], left: [0.2, 2.6, 1.3] }),
  at({ hip: [0, -0.6, 0.8], hipRot: [0.35, 0.4, 0], chest: [0.0, 0.7, -0.1], right: [0.2, 2.7, 2.5],
    left: [1.1, 2.4, -1.0], jetR: 1.3, ...CROSS }),
  at({ hip: [0, -0.55, 0.75], hipRot: [0.3, 0.7, 0], chest: [-0.05, 1.1, -0.1], right: [1.6, 3.4, 1.0],
    left: [1.1, 2.4, -1.2], ...CROSS })],
  // Up on one toe with the other arm out for balance, as if somebody were giving marks for it.
  uppercut: [at({ hip: [0, -0.95, 0], hipRot: [0.45, 0, 0], chest: [0.3, -0.4, 0], head: [-0.5, 0],
    right: [-0.7, 0.7, 0.7], left: [0.9, 1.9, 1.0] }),
  at({ hip: [0, 0.2, 0.25], hipRot: [-0.15, 0.2, 0], chest: [-0.2, 0.3, 0], head: [-0.4, 0], right: [-0.3, 4.4, 1.5],
    left: [1.3, 2.2, -0.5], footL: [0.1, 0, 0.1, 0.5], footR: [-0.2, 1.0, 0.7, 0.4], plant: 0 }),
  at({ hip: [0, 0.25, 0.1], hipRot: [-0.2, 0.3, 0], chest: [-0.3, 0.4, 0], head: [-0.4, 0], right: [-0.2, 5.0, 0.4],
    left: [1.4, 2.1, -0.5], footL: [0.1, 0, 0.1, 0.5], footR: [-0.2, 1.1, 0.5, 0.5], plant: 0 })],
  guardBreak: [at({ hip: [0, -0.1, -0.2], chest: [-0.1, 0.3, 0], left: [0.5, 4.6, 0.0] }),
    at({ hip: [0, -0.5, 0.35], hipRot: [0.4, -0.2, 0], chest: [0.25, -0.2, 0], left: [0.2, 2.3, 2.2] }),
    at({ hip: [0, -0.6, 0.3], hipRot: [0.45, -0.2, 0], chest: [0.35, -0.3, 0], left: [0.0, 0.9, 1.9] })],
  // Drops to one knee and puts both of them through the road.
  groundSlam: [at({ hip: [0, 0.2, -0.1], hipRot: [-0.1, 0, 0], chest: [-0.3, 0, 0], left: [0.3, 4.9, -0.3],
    right: [-0.3, 4.9, -0.3] }),
  at({ hip: [0, -1.25, 0.25], hipRot: [0.5, 0, 0], chest: [0.5, 0, 0], head: [-0.6, 0], left: [0.3, 0.75, 1.5],
    right: [-0.3, 0.75, 1.5], ...LOW }),
  at({ hip: [0, -1.2, 0.2], hipRot: [0.5, 0, 0], chest: [0.45, 0, 0], head: [-0.6, 0], left: [0.4, 0.8, 1.4],
    right: [-0.4, 0.8, 1.4], ...LOW })],
  lunge: [at({ hip: [0, -0.6, -0.2], hipRot: [0.4, -0.5, 0], chest: [0.2, 0.3, 0], left: [0.9, 2.2, 0.1] }),
    at({ hip: [0, -0.85, 0.75], hipRot: [0.8, -0.5, 0], chest: [0.05, -0.3, 0], head: [-0.6, 0.7],
      left: [0.1, 2.0, 2.7], right: [-0.9, 2.0, -1.2], jetL: 1, ...STEP }),
    at({ hip: [0, -0.85, 0.7], hipRot: [0.8, -0.5, 0], chest: [0.05, -0.3, 0], head: [-0.6, 0.7],
      left: [0.1, 1.9, 2.5], right: [-0.9, 2.0, -1.2], ...STEP })],
  sweep: [at({ hip: [0, -0.9, 0], chest: [0.3, 0.6, 0], left: [1.6, 1.4, 0.2], right: [-1.0, 1.4, 0.6],
    spin: [0, -0.6, 0], ...LOW }),
  at({ hip: [0, -1.1, 0], hipRot: [0.2, 0, 0], chest: [0.2, 0, 0], left: [2.1, 1.0, 0.3], right: [-2.1, 1.0, 0.3],
    footL: [0.3, 0, 0, 0], footR: [-1.7, 0.2, 0.1, 0], plant: 0, spin: [0, TURN * 0.86, 0] }),
  at({ hip: [0, -0.8, 0], left: [1.6, 1.8, 0.3], right: [-1.6, 1.8, 0.3], spin: [0, TURN, 0], ...LOW }),
  { through: true }],

  // One arm out, one arm folded, and round he goes.
  blade_waltz: [at({ hip: [0, -0.35, 0], chest: [0.1, 0.8, 0], left: [1.6, 2.5, -0.5], right: [0.5, 2.6, 0.9] }),
    at({ hip: [0, -0.3, 0.2], hipRot: [0.12, 0, 0], chest: [0.1, 0, 0.1], left: [1.9, 2.9, 0.4],
      right: [-1.9, 2.1, 0.4], footL: [0.2, 0.0, 0.2, 0.3], footR: [-0.3, 0.55, -0.6, 0.8], plant: 0 }),
    at({ hip: [0, -0.3, 0], left: [1.4, 2.4, 0.9], right: [-1.4, 2.4, 0.4] })],
  crosscut: [at({ hip: [0, -0.35, -0.35], hipRot: [0.0, 0, 0], chest: [-0.15, 0, 0], left: [1.4, 4.4, -0.4],
    right: [-1.4, 4.4, -0.4] }),
  at({ hip: [0, -0.6, 0.6], hipRot: [0.45, 0, 0], chest: [0.25, 0, 0], head: [-0.5, 0], left: [0.2, 2.4, 2.4],
    right: [-0.2, 2.6, 2.4], ...STEP }),
  at({ hip: [0, -0.75, 0.55], hipRot: [0.5, 0, 0], chest: [0.35, 0, 0], head: [-0.6, 0], left: [-1.2, 1.2, 1.5],
    right: [1.2, 1.4, 1.6], ...STEP })],
  // Shoulder wheels forward, blades crossed behind them.
  wheel_guard: [at({ hip: [0, -0.5, -0.1], hipRot: [0.2, 0, 0], chest: [0.2, 0, 0], left: [0.4, 2.9, 1.1],
    right: [-0.4, 2.9, 1.1] }),
  at({ hip: [0, -0.6, 0], hipRot: [0.3, 0, 0], chest: [0.3, 0, 0], head: [-0.3, 0], left: [-0.35, 3.3, 1.35],
    right: [0.35, 3.1, 1.4], elbowL: 1.3, elbowR: 1.3, footL: [0.4, 0, 0.7, 0], footR: [-0.4, 0, -0.7, 0.3],
      plant: 0 }),
  at({ hip: [0, -0.5, 0.1], hipRot: [0.25, 0.1, 0], chest: [0.35, 0, 0.1], head: [0.2, 0], left: [1.1, 1.9, 1.0],
    right: [-1.1, 1.8, 0.8] })],
  // One stays behind to hold the pose. The other one has already gone.
  afterimage: [at({ hip: [0, -0.8, -0.3], hipRot: [0.5, -0.6, 0], chest: [0.2, 0, 0], left: [0.6, 2.0, 0.9],
    right: [-1.1, 1.7, -0.9] }),
  at({ hip: [0, -0.75, 0.7], hipRot: [0.7, 0.4, 0], chest: [0.1, 0.4, 0], head: [-0.6, -0.4], right: [0.0, 2.1, 2.6],
    left: [1.3, 2.0, -1.1], jetL: 1.4, jetR: 1.4, ...CROSS }),
  at({ hip: [0, -0.6, 0.6], hipRot: [0.4, 0.8, 0], chest: [0.1, 0.8, 0], head: [-0.4, -0.8], right: [1.3, 2.2, 1.6],
    left: [1.3, 2.0, -1.1], ...CROSS })],
});

const AIR = strikes(pose(LEGS, GUARD), AIR_LIST(at, LEGS, GROUND));

export const ATTACKS = { ...GROUND, ...AIR, airJab: lifted(GROUND.jab, LEGS), airCross: lifted(GROUND.cross, LEGS),
  blade_waltz_2: GROUND.blade_waltz, blade_waltz_3: GROUND.blade_waltz, blade_waltz_4: GROUND.blade_waltz,
  hoodSmash: GROUND.groundSlam };
