// Warbringer fights by numbers: draw back, square up, strike, return to guard. The gun is an arm that happens to be
// loaded, so his right hand stops short and the barrel does the rest.
import { pose } from '../pose.js';
import { lifted, strikes, TURN } from '../strikes.js';
import { AIR_LIST } from './air-attacks.js';
import { GUARD, reaching } from './guard.js';

const LEGS = { footL: [0.6, 0.45, 0.3, 0.2], footR: [-0.6, 0.4, -0.25, 0.5], plant: 0 };
const [L, R] = [[1.15, 2.0, 1.35], [-1.35, 1.7, 0.75]];
/** Fists as places in his own space, so that they end up where the other fellow is. */
const at = (fields) => reaching({ left: L, right: R, ...fields }, GUARD);
const STEP = { footL: [0.8, 0, 0.85, 0], footR: [-0.85, 0.03, -0.7, 0.35], plant: 0 };

const GROUND = strikes(GUARD, {
  jab: [at({ hip: [0, -0.18, -0.2], chest: [0.1, 0.35, 0], left: [1.3, 2.1, 0.5] }),
    at({ hip: [0, -0.2, 0.15], hipRot: [0.12, -0.2, 0], chest: [0.12, -0.42, 0], left: [0.35, 2.15, 2.75] }),
    at({ hip: [0, -0.2, 0.1], hipRot: [0.1, -0.2, 0], chest: [0.12, -0.44, 0], left: [0.4, 2.0, 2.4] })],
  // The muzzle, straight in. It is not fired. It does not need to be.
  cross: [at({ hip: [0, -0.18, -0.25], chest: [0.08, -0.4, 0], right: [-1.45, 1.9, -0.1] }),
    at({ hip: [0, -0.22, 0.2], hipRot: [0.14, 0.2, 0], chest: [0.12, 0.46, 0], right: [-0.45, 2.0, 2.15] }),
    at({ hip: [0, -0.22, 0.1], hipRot: [0.12, 0.2, 0], chest: [0.12, 0.42, 0], right: [-0.6, 1.8, 1.8] })],
  // The side of the gauntlet, plates and all.
  hook: [at({ hip: [0, -0.2, -0.15], hipRot: [0.1, 0.35, 0], chest: [0.12, 0.6, 0.06], left: [2.1, 1.9, 0.0] }),
    at({ hip: [0, -0.24, 0.2], hipRot: [0.14, -0.3, 0], chest: [0.16, -0.45, -0.06], left: [0.6, 2.0, 2.45] }),
    at({ hip: [0, -0.24, 0.15], hipRot: [0.14, -0.45, 0], chest: [0.16, -0.75, -0.06], left: [-0.7, 1.8, 2.0] })],
  rushEnder: [at({ hip: [0, -0.4, -0.4], hipRot: [0.2, 0.45, 0], chest: [0.26, 0.4, 0], left: [0.9, 1.6, 1.0],
    right: [-1.5, 1.3, 0.1] }),
  at({ hip: [0, -0.3, 0.7], hipRot: [0.32, -0.6, 0], chest: [0.16, -0.5, -0.1], head: [-0.1, 0.8],
    left: [0.7, 1.8, 1.7], right: [-1.6, 1.4, 0.0], ...STEP }),
  at({ hip: [0, -0.35, 0.6], hipRot: [0.3, -0.7, 0], chest: [0.2, -0.55, -0.05], head: [-0.1, 0.8],
    left: [0.8, 1.6, 1.5], right: [-1.6, 1.4, 0.0], ...STEP })],
  straight: [at({ hip: [0, -0.14, -0.5], hipRot: [0, -0.3, 0], chest: [0, -0.55, 0], right: [-1.5, 2.2, -0.7] }),
    at({ hip: [0, -0.3, 0.5], hipRot: [0.28, 0.25, 0], chest: [0.16, 0.45, 0], right: [-0.35, 1.95, 2.45], ...STEP }),
    at({ hip: [0, -0.32, 0.4], hipRot: [0.26, 0.3, 0], chest: [0.18, 0.5, 0], right: [-0.2, 1.7, 2.2], ...STEP })],
  // Barrel as a club: round from behind, level, all the way.
  haymaker: [at({ hip: [0, -0.35, -0.4], hipRot: [0.06, -0.7, 0], chest: [0.06, -0.75, 0], right: [-1.8, 2.1, -1.2],
    left: [1.0, 2.0, 1.5] }),
  at({ hip: [0, -0.3, 0.65], hipRot: [0.28, 0.45, 0], chest: [0.18, 0.6, 0], right: [-0.5, 2.1, 2.35],
    left: [1.6, 1.5, -0.2], ...STEP }),
  at({ hip: [0, -0.32, 0.55], hipRot: [0.28, 0.7, 0], chest: [0.2, 0.9, 0], right: [0.9, 1.9, 1.9],
    left: [1.6, 1.4, -0.3], ...STEP })],
  uppercut: [at({ hip: [0, -0.62, 0], hipRot: [0.4, -0.2, 0], chest: [0.3, -0.3, 0], head: [-0.4, 0],
    right: [-0.9, 0.75, 0.6], left: [1.1, 1.6, 1.2] }),
  at({ hip: [0, 0.12, 0.2], hipRot: [-0.05, 0.25, 0], chest: [-0.12, 0.3, 0], head: [-0.4, 0],
    right: [-0.55, 3.2, 1.7], left: [1.5, 1.6, 0.4] }),
  at({ hip: [0, 0.14, 0.1], hipRot: [-0.1, 0.3, 0], chest: [-0.2, 0.35, 0], head: [-0.4, 0],
    right: [-0.6, 4.1, 0.9], left: [1.5, 1.6, 0.2] })],
  guardBreak: [at({ hip: [0, -0.05, -0.3], chest: [-0.05, 0.25, 0], left: [0.9, 4.0, 0.3] }),
    at({ hip: [0, -0.35, 0.35], hipRot: [0.3, 0, 0], chest: [0.3, -0.2, 0], left: [0.4, 1.7, 2.7] }),
    at({ hip: [0, -0.35, 0.3], hipRot: [0.3, 0, 0], chest: [0.32, -0.3, 0], left: [0.4, 1.0, 2.4] })],
  // The spade end of him: both hands, one of them a gun, into the road.
  groundSlam: [at({ hip: [0, 0.08, -0.2], hipRot: [-0.1, 0, 0], chest: [-0.2, 0, 0], left: [0.6, 4.3, 0.2],
    right: [-0.7, 4.2, 0.1] }),
  at({ hip: [0, -0.7, 0.25], hipRot: [0.55, 0, 0], chest: [0.45, 0, 0], head: [-0.5, 0], left: [0.7, 0.8, 2.3],
    right: [-0.6, 1.25, 1.6], ...STEP }),
  at({ hip: [0, -0.66, 0.15], hipRot: [0.5, 0, 0], chest: [0.42, 0, 0], head: [-0.5, 0], left: [0.8, 0.7, 2.1],
    right: [-0.7, 1.2, 1.5], ...STEP })],
  lunge: [at({ hip: [0, -0.5, -0.35], hipRot: [0.3, -0.3, 0], chest: [0.25, 0, 0], left: [0.9, 1.5, 1.0],
    right: [-1.4, 1.4, 0.0] }),
  at({ hip: [0, -0.4, 0.85], hipRot: [0.5, 0.1, 0], chest: [0.1, 0.2, 0], head: [-0.4, 0], left: [1.0, 1.7, 1.5],
    right: [-0.5, 1.8, 2.5], ...STEP }),
  at({ hip: [0, -0.4, 0.7], hipRot: [0.45, 0.1, 0], chest: [0.15, 0.2, 0], head: [-0.4, 0], left: [1.0, 1.6, 1.4],
    right: [-0.6, 1.6, 2.2], ...STEP })],
  // Traverse: three hundred and sixty degrees, gun out.
  sweep: [at({ hip: [0, -0.45, 0], chest: [0.15, 0.5, 0], left: [1.3, 1.5, 0.8], right: [-2.2, 1.4, 0.3],
    spin: [0, -0.5, 0] }),
  at({ hip: [0, -0.5, 0], chest: [0.15, 0, 0], left: [1.6, 1.5, 0.6], right: [-2.5, 1.2, 0.5],
    footL: [0.95, 0, 0.2, 0], footR: [-0.95, 0, -0.2, 0], plant: 0, spin: [0, TURN * 0.86, 0] }),
  at({ hip: [0, -0.4, 0], left: [1.5, 1.6, 0.8], right: [-2.2, 1.4, 0.4], spin: [0, TURN, 0] }), { through: true }],

  // Muzzle to the breastplate, and this time it goes off.
  artillery_fist: [at({ hip: [0, -0.26, -0.6], hipRot: [0.02, -0.55, 0], chest: [0.02, -0.5, 0], head: [0, 0.9],
    left: [0.8, 2.3, 1.7], right: [-1.5, 2.1, -0.95] }),
  at({ hip: [0, -0.26, 0.7], hipRot: [0.24, 0.35, 0], chest: [0.1, 0.5, 0], head: [-0.05, -0.6],
    left: [1.6, 1.7, -0.1], right: [-0.3, 2.2, 2.6], ...STEP }),
  at({ hip: [0, -0.2, 0.2], hipRot: [0.05, 0.1, 0], chest: [-0.1, 0.1, 0], head: [0, -0.2],
    left: [1.6, 1.7, 0.2], right: [-0.8, 2.6, 1.3], ...STEP })],
  // The gun goes up, turns over, and comes down muzzle first like a man planting a flag.
  bunker_buster: [at({ hip: [0, 0.16, -0.2], hipRot: [-0.14, 0, 0], chest: [-0.24, 0, 0], head: [0.3, 0],
    left: [-0.1, 4.0, 0.7], right: [-0.65, 4.4, 0.35] }),
  at({ hip: [0, -0.72, 0.4], hipRot: [0.55, 0, 0], chest: [0.5, 0.1, 0], head: [-0.4, 0], left: [0.3, 1.9, 1.6],
    right: [-0.35, 1.55, 1.9], ...STEP }),
  at({ hip: [0, -0.55, 0.2], hipRot: [0.4, 0, 0], chest: [0.4, 0.1, 0], head: [-0.4, 0], left: [0.5, 1.9, 1.5],
    right: [-0.5, 1.8, 1.7], ...STEP })],
  // Both feet flat and the belts running: he does not walk into them, he is driven.
  tank_tread: [at({ hip: [0, -0.5, -0.25], hipRot: [0.24, 0, 0], chest: [0.2, 0, 0], left: [0.9, 1.6, 1.2],
    right: [-1.0, 1.5, 0.9] }),
  at({ hip: [0, -0.56, 0.2], hipRot: [0.36, -0.22, 0], chest: [0.2, -0.2, 0], head: [-0.3, 0.4],
    left: [0.55, 2.0, 2.2], right: [-1.1, 1.5, 0.8], footL: [0.85, 0, 0.7, 0], footR: [-0.85, 0, -0.3, 0], plant: 0 }),
  at({ hip: [0, -0.4, 0.1], hipRot: [0.24, 0, 0], chest: [0.16, 0, 0], left: [0.8, 1.8, 1.9],
    right: [-1.1, 1.5, 0.8], footL: [0.85, 0, 0.6, 0], footR: [-0.85, 0, -0.3, 0], plant: 0 })],
  // By the collar, up to eye level, looked over, and dismissed.
  shell_grab: [at({ hip: [0, -0.35, -0.1], hipRot: [0.26, 0.3, 0], chest: [0.1, 0.3, 0], left: [1.6, 1.9, 1.5],
    right: [-1.5, 1.6, 0.1] }),
  at({ hip: [0, 0.06, -0.15], hipRot: [-0.1, 0, 0], chest: [-0.15, 0, 0], head: [-0.3, 0], left: [0.45, 3.7, 1.7],
    right: [-1.2, 1.7, 0.8] }),
  at({ hip: [0, -0.3, 0.5], hipRot: [0.3, -0.35, 0], chest: [0.2, -0.5, 0], left: [0.1, 1.9, 2.7],
    right: [-1.4, 1.7, 0.1], ...STEP })],
  // One knee, both side plates together, and nothing to be seen of him from the front but steel.
  iron_wall: [at({ hip: [0, -0.62, -0.2], hipRot: [0.12, 0, 0], chest: [0.2, 0, 0], head: [0.3, 0],
    left: [0.7, 2.3, 1.35], right: [-0.7, 2.2, 1.05], elbowL: 1.5, elbowR: 1.5, footL: [0.8, 0, 0.7, 0],
    footR: [-0.75, 0, -0.55, 0.3], plant: 0 }),
  at({ hip: [0, -0.72, -0.05], hipRot: [0.18, 0, 0], chest: [0.26, 0, 0], head: [0.34, 0],
    left: [0.5, 2.45, 1.45], right: [-0.5, 2.35, 1.2], elbowL: 1.6, elbowR: 1.6, footL: [0.85, 0, 0.75, 0],
    footR: [-0.8, 0, -0.6, 0.3], plant: 0 }),
  at({ hip: [0, -0.3, 0.65], hipRot: [0.25, 0, 0], chest: [0.1, 0, 0], head: [0, 0], left: [1.3, 2.3, 1.9],
    right: [-1.3, 2.2, 1.5], elbowL: 1.4, elbowR: 1.4, ...STEP })],
});

const AIR = strikes(pose(LEGS, GUARD), AIR_LIST(at, LEGS, GROUND));

export const ATTACKS = { ...GROUND, ...AIR, airJab: lifted(GROUND.jab, LEGS), airCross: lifted(GROUND.cross, LEGS),
  hoodSmash: GROUND.groundSlam };
