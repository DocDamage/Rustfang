// Sawtooth fences. The saw is always the end of the line: it thrusts, slashes and spins, and the rest of him follows.
import { pose } from '../pose.js';
import { lifted, strikes, TURN } from '../strikes.js';
import { GUARD } from './guard.js';

const LEGS = { footL: [0.26, 0.5, -0.7, 0.8], footR: [-0.24, 0.85, 0.5, 0], plant: 0 };
const LUNGE = { footL: [0.26, 0.06, -1.25, 0.6], footR: [-0.22, 0, 1.3, 0], plant: 0 };
const THRUST = { hip: [0, -0.62, 0.62], hipRot: [0.2, 0.78, 0], chest: [0.08, 0.3, 0], head: [-0.05, -0.1],
  handL: [1.45, 0.75, -0.85], handR: [-1.35, 0.42, 1.35], elbowR: -0.3 };

const GROUND = strikes(GUARD, {
  jab: [{ chest: [0.06, -0.1, 0], handR: [-1.1, 0.15, 0.15], elbowR: 0.4 },
    { ...THRUST, hip: [0, -0.34, 0.36] },
    { hip: [0, -0.3, 0.25], handR: [-1.5, 0.1, 1.05] }],
  cross: [{ hipRot: [0.04, 0.1, 0], chest: [0.05, -0.75, 0.06], handR: [-1.75, 0.55, -0.45], elbowR: 0.4 },
    { hip: [0, -0.34, 0.4], hipRot: [0.1, 0.75, 0], chest: [0.16, 0.62, 0], handR: [-0.05, 0.3, 1.5], elbowR: 0.5 },
    { hip: [0, -0.32, 0.35], hipRot: [0.1, 0.9, 0], chest: [0.16, 0.9, 0], handR: [0.55, 0.1, 1.15], elbowR: 0.8 }],
  hook: [{ hip: [0, -0.55, 0.1], hipRot: [0.12, 0.9, 0], chest: [0.3, 0.7, -0.1], handR: [0.5, -0.75, 0.9],
    elbowR: 0.8 },
  { hip: [0, -0.1, 0.36], hipRot: [-0.05, 0.3, 0], chest: [-0.12, -0.25, 0.1], handR: [-1.2, 1.15, 1.05] },
  { hip: [0, -0.06, 0.3], chest: [-0.2, -0.5, 0.12], handR: [-1.65, 1.35, 0.1] }],
  // Two full turns with the saw at arm's length.
  rushEnder: [{ hip: [0, -0.5, 0], chest: [0.1, -0.7, 0], handR: [-1.6, 0.2, -0.6], spin: [0, -0.7, 0] },
    { hip: [0, -0.4, 0.3], chest: [0.08, 0.3, 0], handR: [-2.1, 0.25, 0.75], handL: [1.7, 0.2, -0.4],
      spin: [0, TURN, 0], elbowR: 0 },
    { hip: [0, -0.4, 0.3], chest: [0.1, 0.5, 0], handR: [-1.9, 0.1, 0.6], handL: [1.7, 0.1, -0.4],
      spin: [0, TURN * 2, 0] }, { through: true }],
  straight: [{ hip: [0, -0.5, -0.3], hipRot: [0.06, 0.85, 0], chest: [0, -0.25, 0], handR: [-1.0, 0.25, -0.35],
    handL: [1.0, 0.7, 0.75], elbowR: 0.9 }, { ...THRUST, ...LUNGE },
  { ...THRUST, ...LUNGE, hip: [0, -0.55, 0.5], handR: [-1.4, 0.2, 1.2] }],
  // Wound right up like a spring, then the saw goes all the way round with everything behind it.
  haymaker: [{ hip: [0, -0.85, -0.2], hipRot: [0.2, -0.35, 0], chest: [0.15, -1.0, -0.1], handR: [-1.2, 0.05, -1.05],
    handL: [0.6, 0.1, 1.05], elbowR: 0.6 },
  { hip: [0, -0.5, 0.75], hipRot: [0.2, 0.9, 0], chest: [0.2, 0.85, 0], handR: [-0.55, 0.35, 1.65],
    handL: [1.5, 0.6, -0.9], ...LUNGE },
  { hip: [0, -0.55, 0.7], hipRot: [0.2, 1.2, 0], chest: [0.25, 1.15, 0], handR: [0.75, 0.05, 1.05],
    handL: [1.5, 0.6, -0.9], ...LUNGE }],
  uppercut: [{ hip: [0, -1.0, 0.05], hipRot: [0.35, 0.3, 0], chest: [0.45, -0.3, 0], handR: [-1.2, -0.95, 0.7],
    elbowR: 0.3 },
  { hip: [0, 0.18, 0.3], hipRot: [-0.15, 0.4, 0], chest: [-0.3, 0.2, 0], head: [-0.3, 0], handR: [-0.75, 1.75, 0.65],
    handL: [1.2, -0.6, -0.4], footL: [0.2, 0.5, -0.5, 0.9], footR: [-0.24, 0.1, 0.1, 0.8], plant: 0, elbowR: 0 },
  { hip: [0, 0.2, 0.2], chest: [-0.4, 0.3, 0], head: [-0.4, 0], handR: [-0.85, 1.75, -0.2],
    footL: [0.2, 0.7, -0.4, 0.9], footR: [-0.24, 0.35, 0.1, 0.8], plant: 0 }],
  guardBreak: [{ hip: [0, 0.02, -0.1], hipRot: [-0.05, 0.45, 0], chest: [-0.25, 0.1, 0], handR: [-0.8, 1.7, -0.35],
    elbowR: 0.6 },
  { hip: [0, -0.5, 0.45], hipRot: [0.22, 0.4, 0], chest: [0.42, 0.2, 0], handR: [-0.8, 0.15, 1.6] },
  { hip: [0, -0.6, 0.45], hipRot: [0.25, 0.4, 0], chest: [0.55, 0.2, 0], handR: [-0.85, -0.75, 1.3] }],
  // Drives the bar into the road and tears a trench toward himself.
  groundSlam: [{ hip: [0, 0.25, -0.05], hipRot: [-0.1, 0.2, 0], chest: [-0.4, 0, 0], handL: [0.1, 1.55, 0.1],
    handR: [-0.45, 1.7, 0], footL: [0.3, 0.6, -0.5, 0.8], footR: [-0.3, 0.4, 0.2, 0.6], plant: 0 },
  { hip: [0, -1.1, 0.25], hipRot: [0.5, 0.2, 0], chest: [0.6, 0, 0], head: [-0.5, 0], handL: [0.0, -0.55, 1.25],
    handR: [-0.4, -0.7, 1.35], footL: [0.4, 0, -0.85, 0.5], footR: [-0.36, 0, 0.75, 0], plant: 0 },
  { hip: [0, -1.0, -0.1], hipRot: [0.4, 0.4, 0], chest: [0.5, -0.2, 0], head: [-0.45, 0], handL: [0.1, -0.7, 0.9],
    handR: [-0.7, -0.95, 0.85], footL: [0.4, 0, -0.85, 0.5], footR: [-0.36, 0, 0.75, 0], plant: 0 }],
  lunge: [{ hip: [0, -0.7, 0], hipRot: [0.3, 0.7, 0], chest: [0.2, 0, 0], handR: [-1.0, 0.1, -0.1] },
    { ...THRUST, ...LUNGE, hip: [0, -0.85, 0.8], hipRot: [0.35, 0.8, 0] },
    { ...THRUST, ...LUNGE, hip: [0, -0.7, 0.6], handR: [-1.4, 0.2, 1.2] }],
  // Flat to the road, saw out, once round.
  sweep: [{ hip: [0, -1.2, 0], hipRot: [0.3, 0, 0], chest: [0.4, -0.6, 0], handR: [-1.7, -0.5, -0.4],
    handL: [0.6, -1.1, 0.7], spin: [0, -0.8, 0], footL: [0.3, 0, -0.2, 0], footR: [-0.9, 0.04, 0.5, 0], plant: 0 },
  { hip: [0, -1.25, 0], hipRot: [0.3, 0, -0.1], chest: [0.35, 0, 0], handR: [-2.1, -0.65, 0.6],
    handL: [0.6, -1.15, 0.6], spin: [0, 1.4, 0], footL: [0.3, 0, -0.2, 0], footR: [-0.9, 0.1, 1.2, -0.2], plant: 0 },
  { hip: [0, -1.05, 0], hipRot: [0.25, 0, 0], chest: [0.3, 0.3, 0], handR: [-2, -0.5, 0.5], spin: [0, TURN, 0],
    footL: [0.3, 0, -0.2, 0], footR: [-0.7, 0.05, 1.0, 0], plant: 0 }, { through: true }],
  // The signature: saw buried to the hilt, both hands on it, feeding.
  shred: [{ hip: [0, -0.4, 0.2], chest: [0.1, -0.2, 0], handL: [0.1, 0.15, 0.95], handR: [-0.6, 0.2, 0.6] },
    { hip: [0, -0.5, 0.55], hipRot: [0.25, 0.4, 0], chest: [0.2, 0.2, 0], handL: [0.05, 0.15, 1.25],
      handR: [-0.55, 0.25, 1.45] },
    { hip: [0, -0.5, 0.5], hipRot: [0.25, 0.4, 0], chest: [0.24, 0.25, 0], handL: [0.05, 0.1, 1.1],
      handR: [-0.55, 0.15, 1.3] }],
  paperShredder: [{ hip: [0, -0.62, 0.6], hipRot: [0.3, 0.5, 0], chest: [0.3, 0.3, 0], handL: [0.05, -0.3, 1.2],
    handR: [-0.55, -0.35, 1.4] },
  { hip: [0, 0.05, 0.6], hipRot: [-0.1, 0.4, 0], chest: [-0.25, 0.1, 0], head: [-0.2, 0], handL: [0.0, 1.3, 0.8],
    handR: [-0.6, 1.5, 0.95] },
  { hip: [0, 0.02, 0.4], hipRot: [-0.1, 0.3, 0], chest: [-0.35, 0, 0], head: [-0.3, 0], handL: [0.8, 1.2, 0.1],
    handR: [-0.9, 1.7, -0.3] }],
});

const AIR = strikes(pose(LEGS, GUARD), {
  // Heels over head, blade leading.
  spike: [{ chest: [-0.45, 0, 0], handL: [0.1, 1.5, 0], handR: [-0.45, 1.7, -0.2], spin: [-0.4, 0, 0] },
    { chest: [0.55, 0, 0], handL: [0.1, 0.1, 1.2], handR: [-0.5, -0.2, 1.5], spin: [TURN * 0.6, 0, 0] },
    { chest: [0.6, 0, 0], handL: [0.3, -0.6, 0.9], handR: [-0.7, -0.9, 0.9], spin: [TURN, 0, 0] }, { through: true }],
  // Point down, turning like a drill.
  fallingSlam: [{ hip: [0, 0.2, 0], hipRot: [-0.2, 0, 0], chest: [-0.3, 0, 0], handL: [0.1, 1.55, 0.2],
    handR: [-0.45, 1.75, 0.1] },
  { hipRot: [0.9, 0, 0], chest: [0.35, 0, 0], head: [-0.6, 0], handL: [0.15, 0.55, 1.25], handR: [-0.35, 0.7, 1.45],
    footL: [0.12, 1.5, -1.2, 1.2], footR: [-0.12, 1.4, -1.35, 1.2] }, GROUND.groundSlam.follow,
  { landing: GROUND.groundSlam.hit }],
  spinKick: [{ hip: [0, -0.3, 0], hipRot: [0.1, 0, 0], chest: [0.15, -0.7, 0], spin: [0, -0.6, 0],
    footL: [0.2, 0, 0, 0], footR: [-0.7, 0.8, 0.1, 0] },
  { hip: [0, 0, 0], hipRot: [0, 0, 0.6], chest: [0, 0, 0.3], spin: [0, TURN * 0.6, 0], handL: [1.4, 0.4, 0],
    handR: [-1.8, 0.9, -0.2], footL: [0.12, 0, 0, 0], footR: [-1.9, 2.0, 0.2, -0.2] },
  { hip: [0, -0.3, 0], hipRot: [0, 0, 0.2], spin: [0, TURN * 2, 0], footL: [0.3, 0, 0.1, 0],
    footR: [-1.0, 0.7, 0.2, 0] }, { through: true }],
  wallJab: [{ hipRot: [0, 0.6, 0], chest: [0, -0.6, 0], handL: [0.7, 0.9, 0.85], handR: [-1.6, 0.4, -0.5] },
    { hipRot: [0, 0.3, 0], chest: [0.05, 0.5, 0], handL: [0.7, 0.9, 0.85], handR: [-0.4, 0.4, 1.4] },
    { hipRot: [0, 0.3, 0], chest: [0, 0.8, 0], handL: [0.7, 0.9, 0.85], handR: [0.3, 0.1, 1.1] }],
  tearDown: [{ hip: [0, 0.1, -0.35], handL: [0.6, 1.2, 0.8], handR: [-0.8, 1.5, 0.4] },
    { hip: [0, -0.2, -0.75], hipRot: [-0.3, 0.6, 0], chest: [0.4, 0.8, 0], handL: [0.7, 0.4, 0.8],
      handR: [-0.3, -0.6, 1.4] },
    { hip: [0, -0.2, -0.7], hipRot: [-0.2, 0.9, 0], chest: [0.5, 1.0, 0], handL: [0.9, -0.2, 0.6],
      handR: [0.1, -1.0, 0.9] }],
  // Turning end over end with the saw held flat: whoever is in the middle is hit on every turn.
  skipRope: [{ hipRot: [0.4, 0, 0], chest: [0.3, 0, 0], handL: [0.4, 0.2, 1.0], handR: [-0.6, 0.3, 1.2],
    footL: [0.2, 1.4, 0.2, 0.4], footR: [-0.2, 1.4, 0.2, 0.4] },
  { hipRot: [0.5, 0, 0], chest: [0.4, 0, 0], handL: [0.2, 0.2, 1.1], handR: [-0.5, 0.3, 1.5], spin: [TURN, 0, 0],
    footL: [0.2, 1.5, 0.1, 0.4], footR: [-0.2, 1.5, 0.1, 0.4] },
  { hipRot: [0.3, 0, 0], chest: [0.2, 0, 0], handR: [-0.7, 0.2, 1.4], spin: [TURN * 2, 0, 0] }, { through: true }],
});

export const ATTACKS = { ...GROUND, ...AIR, airJab: lifted(GROUND.cross, LEGS), airCross: lifted(GROUND.hook, LEGS),
  hoodSmash: GROUND.groundSlam };
