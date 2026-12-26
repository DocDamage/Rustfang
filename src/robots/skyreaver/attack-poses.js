// Skyreaver fights the way other people conduct: from the shoulder, at arm's length, chin up. Long lines, one leg off
// the ground whenever there is an excuse, and the wings always a little behind the rest of him.
import { pose } from '../pose.js';
import { lifted, strikes, TURN } from '../strikes.js';
import { AIR_LIST } from './air-attacks.js';
import { GUARD, reaching } from './guard.js';

const LEGS = { footL: [0.24, 0.55, 0.2, 0.7], footR: [-0.26, 0.3, -0.45, 1.1], plant: 0 };
const [L, R] = [[0.55, 3.45, 1.35], [-1.0, 2.7, 0.5]];
/** Hands as places in his own space, so that the point ends up where the other fellow is. */
const at = (fields) => reaching({ left: L, right: R, ...fields }, GUARD);
const STEP = { footL: [0.32, 0, 1.05, 0], footR: [-0.34, 0.05, -1.0, 0.55], plant: 0 };
const CRANE = { footL: [0.2, 1.15, 0.5, 0.5], footR: [-0.12, 0, -0.05, 0], plant: 0 }; // one knee up, for show

const GROUND = strikes(GUARD, {
  // Two fingers' worth of contempt, and back.
  jab: [at({ hip: [0, -0.04, -0.2], chest: [0.02, 0.35, 0], left: [0.9, 3.3, 0.4] }),
    at({ hip: [0, -0.1, 0.2], hipRot: [0.12, -0.5, 0], chest: [0.1, -0.5, 0], head: [0, 0.85],
      left: [0.12, 3.5, 2.3] }),
    at({ hip: [0, -0.1, 0.12], hipRot: [0.1, -0.5, 0], chest: [0.08, -0.55, 0], head: [0, 0.85],
      left: [0.05, 3.2, 2.0] })],
  cross: [at({ hip: [0, -0.06, -0.2], hipRot: [0, -0.4, 0], chest: [0.02, -0.5, 0], right: [-1.3, 3.0, -0.6] }),
    at({ hip: [0, -0.14, 0.3], hipRot: [0.18, 0.3, 0], chest: [0.12, 0.45, 0], head: [0, -0.4],
      right: [-0.2, 3.2, 2.35], left: [1.0, 3.0, -0.2] }),
    at({ hip: [0, -0.14, 0.2], hipRot: [0.16, 0.35, 0], chest: [0.12, 0.5, 0], head: [0, -0.4],
      right: [0.1, 2.8, 2.0], left: [1.0, 3.0, -0.2] })],
  // The back of the hand, and the wing that comes with it.
  hook: [at({ hip: [0, -0.08, -0.1], hipRot: [0.05, 0.45, 0], chest: [0.05, 0.75, 0.05], head: [0, -0.8],
    left: [-0.7, 3.6, 0.9] }),
  at({ hip: [0, -0.12, 0.25], hipRot: [0.1, -0.35, 0], chest: [0.05, -0.6, 0], head: [0, 0.6],
    left: [0.9, 3.4, 1.9] }),
  at({ hip: [0, -0.12, 0.2], hipRot: [0.08, -0.5, 0], chest: [0.05, -0.9, 0], head: [0, 0.9],
    left: [1.9, 3.2, 0.7] })],
  // Turned round once and struck with everything on that side.
  rushEnder: [at({ hip: [0, -0.3, -0.35], hipRot: [0.15, 0.6, 0], chest: [0.15, 0.6, 0], left: [-0.4, 3.0, 0.9],
    right: [-1.4, 2.6, -0.6] }),
  at({ hip: [0, -0.12, 0.55], hipRot: [0.2, -0.6, 0], chest: [0.05, -0.7, 0], head: [0, 1.0],
    left: [0.7, 3.5, 2.3], right: [-1.5, 3.2, -0.7], jetL: 0.8, ...STEP }),
  at({ hip: [0, -0.16, 0.5], hipRot: [0.16, -0.75, 0], chest: [0.05, -0.8, 0], head: [0, 1.1],
    left: [1.7, 3.5, 1.4], right: [-1.5, 3.2, -0.8], ...STEP })],
  // The spear, all of it, at the end of all of him.
  straight: [at({ hip: [0, -0.1, -0.5], hipRot: [-0.04, -0.7, 0], chest: [0, -0.55, 0], head: [0, 1.0],
    left: [0.6, 3.2, 1.7], right: [-1.25, 3.3, -1.0], elbowR: 1.0 }),
  at({ hip: [0, -0.34, 0.65], hipRot: [0.3, 0.3, 0], chest: [0.14, 0.5, 0], head: [-0.2, -0.6],
    right: [-0.15, 3.1, 2.75], left: [1.3, 3.0, -0.9], ...STEP }),
  at({ hip: [0, -0.34, 0.6], hipRot: [0.28, 0.35, 0], chest: [0.14, 0.55, 0], head: [-0.2, -0.65],
    right: [-0.1, 2.9, 2.6], left: [1.3, 2.9, -0.9], ...STEP })],
  haymaker: [at({ hip: [0, -0.4, -0.6], hipRot: [0.1, -1.0, 0], chest: [0.1, -0.7, 0], head: [0, 1.4],
    left: [0.7, 3.4, 1.5], right: [-1.0, 2.8, -1.6], jetR: 0.8 }),
  at({ hip: [0, -0.4, 1.0], hipRot: [0.42, 0.5, 0], chest: [0.12, 0.6, 0], head: [-0.3, -0.9],
    right: [0.05, 3.0, 3.1], left: [1.4, 3.3, -1.0], jetR: 1.6, footL: [0.3, 0, 1.4, 0],
    footR: [-0.3, 0.25, -1.4, 0.9], plant: 0 }),
  at({ hip: [0, -0.42, 0.95], hipRot: [0.4, 0.6, 0], chest: [0.12, 0.75, 0], head: [-0.3, -1.0],
    right: [0.7, 3.0, 2.8], left: [1.4, 3.2, -1.1], footL: [0.3, 0, 1.4, 0], footR: [-0.3, 0.2, -1.4, 0.8],
    plant: 0 })],
  // Point first, from the ground to over his own crest.
  uppercut: [at({ hip: [0, -0.7, -0.05], hipRot: [0.45, -0.4, 0], chest: [0.35, -0.3, 0], head: [-0.4, 0.5],
    right: [-0.9, 1.5, 0.7], left: [0.9, 2.6, 1.0] }),
  at({ hip: [0, 0.12, 0.15], hipRot: [-0.1, 0.2, 0], chest: [-0.12, 0.25, 0], head: [-0.4, -0.2],
    right: [-0.4, 4.6, 1.5], left: [1.2, 2.8, -0.5], jetR: 0.9, ...CRANE }),
  at({ hip: [0, 0.16, 0.05], hipRot: [-0.16, 0.25, 0], chest: [-0.25, 0.3, 0], head: [-0.5, -0.2],
    right: [-0.5, 5.4, 0.5], left: [1.3, 2.7, -0.6], ...CRANE })],
  guardBreak: [at({ hip: [0, 0.05, -0.2], chest: [-0.1, 0.4, 0], left: [0.8, 5.2, 0.1], right: [-1.2, 2.8, 0.1] }),
    at({ hip: [0, -0.3, 0.35], hipRot: [0.3, -0.2, 0], chest: [0.3, -0.35, 0], left: [0.35, 2.7, 2.0] }),
    at({ hip: [0, -0.34, 0.3], hipRot: [0.32, -0.25, 0], chest: [0.35, -0.4, 0], left: [0.2, 1.8, 1.7] })],
  groundSlam: [at({ hip: [0, 0.2, -0.1], hipRot: [-0.15, 0, 0], chest: [-0.25, 0, 0], head: [-0.2, 0],
    left: [0.3, 5.4, -0.1], right: [-0.3, 5.4, -0.1], ...CRANE }),
  at({ hip: [0, -0.95, 0.3], hipRot: [0.6, 0, 0], chest: [0.45, 0, 0], head: [-0.7, 0], left: [0.4, 1.2, 1.9],
    right: [-0.4, 1.2, 1.9], ...STEP }),
  at({ hip: [0, -0.9, 0.2], hipRot: [0.55, 0, 0], chest: [0.45, 0, 0], head: [-0.7, 0], left: [0.6, 1.0, 1.7],
    right: [-0.6, 1.0, 1.7], ...STEP })],
  // Flat out along the road, spear ahead, both feet behind.
  lunge: [at({ hip: [0, -0.5, -0.4], hipRot: [0.3, -0.5, 0], chest: [0.2, -0.3, 0], head: [-0.3, 0.8],
    right: [-1.1, 2.4, -0.9], left: [0.7, 2.8, 1.4] }),
  at({ hip: [0, -0.4, 0.9], hipRot: [0.95, 0.2, 0], chest: [0.1, 0.3, 0], head: [-0.8, -0.4],
    right: [-0.2, 2.6, 3.1], left: [1.7, 2.7, -0.3], jetL: 1, jetR: 1, footL: [0.24, 0.35, -0.7, 0.9],
    footR: [-0.24, 0.5, -1.3, 1.2], plant: 0 }),
  at({ hip: [0, -0.45, 0.7], hipRot: [0.75, 0.25, 0], chest: [0.1, 0.35, 0], head: [-0.7, -0.5],
    right: [-0.1, 2.2, 2.6], left: [1.7, 2.6, -0.3], ...STEP })],
  sweep: [at({ hip: [0, -0.9, 0], hipRot: [0.2, -0.4, 0], chest: [0.25, -0.5, 0], right: [-1.8, 1.8, -0.2],
    left: [1.2, 2.2, 0.6], spin: [0, -0.5, 0] }),
  at({ hip: [0, -1.0, 0], hipRot: [0.2, 0, 0], chest: [0.3, 0, 0], right: [-1.9, 1.6, 0.9], left: [1.7, 2.4, -0.2],
    footL: [0.55, 0, 0.5, 0], footR: [-0.9, 0.1, 0.4, 0.2], plant: 0, spin: [0, TURN * 0.86, 0] }),
  at({ hip: [0, -0.6, 0], right: [-1.5, 2.0, 0.8], left: [1.5, 2.8, 0], spin: [0, TURN, 0] }), { through: true }],

  // Arm locked straight, the wing standing out along it, and then the whole length of both comes round.
  wing_scythe: [at({ hip: [0, -0.25, -0.3], hipRot: [0.08, 0.7, 0], chest: [0.1, 0.9, 0.1], head: [0.05, -0.6],
    left: [1.3, 4.3, -1.5], right: [-1.2, 2.6, 0.7] }),
  at({ hip: [0, -0.45, 0.6], hipRot: [0.3, -0.35, -0.05], chest: [0.2, -0.45, -0.12], head: [-0.1, 0.6],
    left: [0.5, 2.9, 2.5], right: [-1.5, 3.0, -0.8], jetL: 1.2, ...STEP }),
  at({ hip: [0, -0.5, 0.55], hipRot: [0.28, -0.7, -0.05], chest: [0.2, -0.95, -0.1], head: [-0.1, 1.2],
    left: [-1.4, 2.3, 1.7], right: [-1.5, 3.0, -0.9], ...STEP })],
  // The elbow goes off, and he goes with it.
  thruster_punch: [at({ hip: [0, -0.35, -0.5], hipRot: [0.12, 0.6, 0], chest: [0.12, 0.8, 0.05], head: [0, -0.9],
    left: [1.1, 3.1, -1.4], right: [-0.7, 3.1, 1.5], elbowL: 0.9, jetL: 1.2 }),
  at({ hip: [0, -0.35, 1.0], hipRot: [0.45, -0.4, 0], chest: [0.1, -0.6, 0], head: [-0.3, 0.8],
    left: [0.0, 3.0, 3.1], right: [-1.5, 3.2, -0.8], jetL: 2.4, footL: [0.3, 0, 1.3, 0],
    footR: [-0.3, 0.3, -1.3, 0.9], plant: 0 }),
  // It is some time before he gets the arm back.
  at({ hip: [0, -0.3, 0.6], hipRot: [0.1, -0.2, 0], chest: [-0.15, 0.2, 0], head: [-0.2, 0.1],
    left: [0.9, 4.6, 1.5], right: [-1.5, 3.0, -0.5], jetL: 0.5, ...STEP })],
  // Two fingers, one eye. That one.
  target_lock: [at({ hip: [0, 0.02, -0.15], hipRot: [-0.05, -0.2, 0], chest: [-0.05, -0.2, 0], head: [0.05, 0.4],
    left: [0.35, 4.2, 0.8] }),
  at({ hip: [0, 0.06, 0.05], hipRot: [0.02, -0.4, 0], chest: [-0.02, -0.4, 0], head: [0.1, 0.8],
    left: [0.05, 3.9, 2.2], right: [-1.6, 3.0, -0.4], ...CRANE }),
  at({ hip: [0, 0.04, 0], hipRot: [0, -0.4, 0], chest: [-0.05, -0.4, 0], head: [-0.1, 0.8],
    left: [0.1, 4.0, 2.0], right: [-1.6, 3.0, -0.4], ...CRANE })],
});

const AIR = strikes(pose(LEGS, GUARD), AIR_LIST(at, LEGS, GROUND));

export const ATTACKS = { ...GROUND, ...AIR, airJab: lifted(GROUND.jab, LEGS), airCross: lifted(GROUND.cross, LEGS),
  hoodSmash: GROUND.groundSlam };
