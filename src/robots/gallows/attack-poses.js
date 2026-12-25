// Gallows hits people with a door, and then with a crane. The crane has to be fetched from behind him first, and it
// always takes the rest of him along when it goes.
import { pose } from '../pose.js';
import { lifted, strikes, TURN } from '../strikes.js';
import { GUARD } from './guard.js';

const LEGS = { footL: [0.44, 0.5, 0.2, 0.4], footR: [-0.46, 0.4, -0.3, 0.8], plant: 0 };
const WIDE = { footL: [0.72, 0, 0.95, 0], footR: [-0.75, 0.04, -0.95, 0.4], plant: 0 };

const GROUND = strikes(GUARD, {
  // The edge of the door.
  jab: [{ chest: [0.12, 0.4, -0.15], handL: [1.1, 0.1, 0.5], elbowL: 0.8 },
    { hip: [0, -0.24, 0.3], chest: [0.24, -0.5, -0.1], handL: [0.35, 0.3, 1.62], elbowL: 0 },
    { hip: [0, -0.24, 0.2], chest: [0.2, -0.25, -0.12], handL: [0.6, 0.1, 1.3] }],
  // And the flat of it, back the other way.
  cross: [{ chest: [0.16, -0.75, -0.05], handL: [-0.2, 0.1, 1.2], elbowL: 1.0 },
    { hip: [0.1, -0.24, 0.2], chest: [0.1, 0.55, -0.15], handL: [1.45, 0.3, 0.95], elbowL: 0.1 },
    { hip: [0.1, -0.24, 0.16], chest: [0.1, 0.8, -0.15], handL: [1.6, 0.1, 0.3] }],
  hook: [{ hip: [-0.05, -0.35, 0], chest: [0.2, -0.7, 0.1], handR: [-2.4, -0.8, -0.8], elbowR: 0.8 },
    { hip: [0.1, -0.4, 0.2], hipRot: [0.1, 0.1, -0.1], chest: [0.3, 0.4, -0.2], handR: [-1.1, -0.5, 2.3],
      handL: [1.2, 0.2, 0.2] },
    { hip: [0.12, -0.4, 0.2], hipRot: [0.1, 0.3, -0.1], chest: [0.3, 0.9, -0.2], handR: [0.4, -0.4, 2.2],
      handL: [1.4, 0.2, -0.1] }],
  // Door in front, and he simply walks through them.
  rushEnder: [{ hip: [0, -0.6, -0.2], hipRot: [0.25, 0, 0], chest: [0.35, 0.3, -0.1], handL: [0.5, 0.1, 0.9] },
    { hip: [0, -0.5, 0.7], hipRot: [0.45, -0.3, 0], chest: [0.3, -0.35, 0], head: [-0.4, 0.3], handL: [0.1, 0.35, 1.5],
      handR: [-2.0, -0.7, -1.2], ...WIDE },
    { hip: [0, -0.5, 0.6], hipRot: [0.4, -0.2, 0], chest: [0.3, -0.2, 0], head: [-0.35, 0.2], handL: [0.3, 0.3, 1.4],
      handR: [-2.0, -0.8, -1.0], ...WIDE }],
  straight: [{ hip: [-0.1, -0.35, -0.4], hipRot: [0, -0.5, 0.05], chest: [0.05, -0.8, 0.1], handR: [-2.0, 0.5, -1.5],
    handL: [0.5, 0.4, 1.2], elbowR: 0.9 },
  { hip: [0.1, -0.45, 0.6], hipRot: [0.2, 0.2, -0.1], chest: [0.3, 0.5, -0.15], handR: [-0.75, 0.3, 2.95],
    handL: [1.4, 0.1, -0.4], elbowR: 0, ...WIDE },
  { hip: [0.1, -0.45, 0.45], hipRot: [0.2, 0.2, -0.1], chest: [0.35, 0.6, -0.15], handR: [-0.5, -0.3, 2.6],
    handL: [1.4, 0, -0.3], ...WIDE }],
  // All of the boom, all the way round, dragged by the shoulder.
  haymaker: [{ hip: [-0.1, -0.6, -0.2], hipRot: [0.05, -0.7, 0], chest: [0.2, -0.9, 0.1], handR: [-2.3, 0.3, -1.6],
    handL: [0.3, 0.4, 1.3], spin: [0, -0.6, 0] },
  { hip: [0.1, -0.5, 0.4], hipRot: [0.15, 0.2, -0.1], chest: [0.3, 0.4, -0.2], handR: [-1.0, 0.2, 2.8],
    handL: [1.6, 0.2, 0], spin: [0, TURN * 0.94, 0], ...WIDE },
  { hip: [0.1, -0.5, 0.3], hipRot: [0.15, 0.5, -0.1], chest: [0.3, 1.0, -0.2], handR: [0.9, 0, 2.3],
    handL: [1.6, 0.1, -0.4], spin: [0, TURN, 0], ...WIDE }, { through: true }],
  // Hoisted.
  uppercut: [{ hip: [0, -0.85, 0], hipRot: [0.4, 0, 0], chest: [0.5, -0.4, 0.1], head: [-0.4, 0],
    handR: [-1.2, -1.6, 1.4] },
  { hip: [0, 0.1, 0.1], hipRot: [-0.15, 0.1, 0], chest: [-0.25, 0.2, -0.1], head: [-0.4, 0], handR: [-0.8, 2.5, 1.5],
    handL: [1.4, -0.4, 0], ...WIDE },
  { hip: [0, 0.1, 0], chest: [-0.4, 0.2, -0.1], head: [-0.45, 0], handR: [-0.9, 3.0, 0.2], handL: [1.5, -0.5, -0.2],
    ...WIDE }],
  guardBreak: [{ hip: [0, 0, -0.2], chest: [-0.2, -0.3, 0], handR: [-1.3, 2.6, -0.8], handL: [0.6, 0.3, 1.1] },
    { hip: [0, -0.5, 0.4], hipRot: [0.25, 0.1, 0], chest: [0.6, 0.2, 0], handR: [-0.8, 0.3, 2.9],
      handL: [1.3, 0, 0], ...WIDE },
    { hip: [0, -0.6, 0.35], hipRot: [0.3, 0.1, 0], chest: [0.7, 0.2, 0], handR: [-0.7, -1.1, 2.4],
      handL: [1.4, -0.2, 0], ...WIDE }],
  groundSlam: [{ hip: [0, 0.15, -0.1], hipRot: [-0.15, 0, 0], chest: [-0.45, -0.1, 0.05], head: [0.3, 0],
    handR: [-1.0, 3.0, -0.6], handL: [0.3, 2.0, 0.2] },
  { hip: [0, -0.9, 0.2], hipRot: [0.5, 0, 0], chest: [0.8, 0, 0], head: [-0.6, 0], handR: [-0.7, -1.2, 2.3],
    handL: [0.4, -0.7, 1.3], ...WIDE },
  { hip: [0, -0.8, 0], hipRot: [0.4, 0, 0], chest: [0.7, 0, 0], head: [-0.5, 0], handR: [-0.9, -1.2, 1.9],
    handL: [0.6, -0.6, 1.1], ...WIDE }],
  lunge: [{ hip: [0, -0.4, 0], hipRot: [0.3, 0.2, 0], chest: [0.2, 0.3, -0.1], handL: [0.9, 0.2, 0.6] },
    { hip: [0, -0.4, 0.6], hipRot: [0.5, -0.4, 0], chest: [0.2, -0.4, 0], head: [-0.5, 0.4], handL: [0.2, 0.4, 1.6],
      handR: [-1.6, -0.4, -1.9], footL: [0.4, 0.3, 0.6, 0], footR: [-0.4, 0.5, -1.1, 1.0], plant: 0 },
    { hip: [0, -0.4, 0.5], hipRot: [0.4, -0.3, 0], chest: [0.2, -0.3, 0], head: [-0.4, 0.3], handL: [0.4, 0.3, 1.4],
      footL: [0.4, 0.2, 0.6, 0], footR: [-0.4, 0.4, -1.0, 0.9], plant: 0 }],
  // The hook, along the ground, on two metres of chain.
  sweep: [{ hip: [0, -0.8, 0], hipRot: [0.2, -0.4, 0], chest: [0.4, -0.7, 0], handR: [-2.5, -1.3, -1.0],
    spin: [0, -0.5, 0] },
  { hip: [0, -0.85, 0], hipRot: [0.2, 0, 0], chest: [0.45, 0.2, 0], handR: [-1.4, -1.4, 2.3],
    spin: [0, TURN * 0.8, 0], ...WIDE },
  { hip: [0, -0.7, 0], chest: [0.4, 0.6, 0], handR: [0.2, -1.2, 2.2], spin: [0, TURN, 0], ...WIDE }, { through: true }],
  chainWhip: [{ hip: [-0.1, -0.3, 0], chest: [0.1, -0.9, 0.1], handR: [-2.5, 0.6, -0.9], handL: [0.6, 0.2, 1.1] },
    { hip: [0.05, -0.4, 0.2], chest: [0.25, 0.3, -0.1], handR: [-1.0, 0.2, 2.8], handL: [1.3, 0, 0.2] },
    { hip: [0.1, -0.4, 0.2], chest: [0.25, 0.95, -0.15], handR: [0.8, 0, 2.3], handL: [1.5, 0, -0.1] }],
  chainBack: [{ hip: [0.1, -0.4, 0], chest: [0.2, 1.1, -0.1], handR: [1.2, 0.5, 1.7], handL: [1.5, -0.1, -0.1] },
    { hip: [0, -0.4, 0.2], chest: [0.2, -0.1, 0], handR: [-1.0, 0.3, 2.8], handL: [1.0, 0, 0.9] },
    { hip: [-0.1, -0.35, 0.15], chest: [0.15, -0.8, 0.1], handR: [-2.6, 0.1, 0.8], handL: [0.7, 0.2, 1.1] }],
  chainGang: [{ hip: [0, 0.1, -0.3], hipRot: [-0.1, -0.5, 0], chest: [-0.3, -0.7, 0.1], head: [0.2, 0.4],
    handR: [-1.6, 2.7, -1.0], handL: [0.6, 0.8, 1.1], spin: [0, -0.9, 0] },
  { hip: [0, -0.7, 0.5], hipRot: [0.35, 0.1, 0], chest: [0.6, 0.3, 0], head: [-0.4, 0], handR: [-0.8, 0, 2.95],
    handL: [1.5, 0.2, -0.5], spin: [0, TURN * 0.96, 0], ...WIDE },
  { hip: [0, -0.7, 0.4], hipRot: [0.35, 0.3, 0], chest: [0.6, 0.8, 0], head: [-0.4, 0], handR: [0.4, -1.0, 2.4],
    handL: [1.5, 0, -0.5], spin: [0, TURN, 0], ...WIDE }, { through: true }],
  // Casts, leans right back, and has them over his head.
  repossession: [{ hip: [0, -0.3, 0.3], hipRot: [0.2, 0.1, 0], chest: [0.3, 0.4, 0], handR: [-0.8, 0.5, 2.9],
    handL: [1.2, 0.2, 0.4] },
  { hip: [0, -0.35, -0.5], hipRot: [-0.35, 0, 0], chest: [-0.5, -0.1, 0.1], head: [0.3, 0], handR: [-1.0, 2.9, -0.7],
    handL: [0.4, 1.7, 0.4], ...WIDE },
  { hip: [0, -0.6, -0.5], hipRot: [-0.3, -0.5, 0], chest: [-0.2, -1.1, 0.1], head: [0.1, -0.5],
    handR: [-2.2, 0.3, -1.8], handL: [0.4, 0.6, 1.0], ...WIDE }],
});

const AIR = strikes(pose(LEGS, GUARD), {
  spike: [{ chest: [-0.4, 0, 0], handR: [-1.0, 3.0, -0.6], handL: [0.8, 1.2, 0.3] },
    { hipRot: [0.5, 0, 0], chest: [0.7, 0.1, 0], handR: [-0.7, 0, 2.9], handL: [1.3, 0, 0] },
    { hipRot: [0.5, 0, 0], chest: [0.8, 0.1, 0], handR: [-0.7, -1.7, 1.9], handL: [1.3, -0.2, 0] }],
  fallingSlam: [{ hip: [0, 0.1, 0], chest: [-0.3, 0, 0], handR: [-1.0, 3.0, -0.5], handL: [1.0, 2.0, 0] },
    { hip: [0, 0.1, 0], hipRot: [0.3, 0, 0], chest: [0.3, 0, 0], handR: [-0.8, -0.6, 2.4], handL: [0.6, -0.4, 1.3],
      footL: [0.5, 0.7, 0.5, 0.2], footR: [-0.5, 0.7, 0, 0.5] }, GROUND.groundSlam.follow,
    { landing: GROUND.groundSlam.hit }],
  spinKick: [{ hip: [0, -0.4, 0], chest: [0.2, -0.6, 0], handL: [0.4, 0.3, 1.2], spin: [0, -0.6, 0] },
    { hip: [0, -0.3, 0], chest: [0.1, 0.2, -0.2], handL: [1.65, 0.4, 0.5], handR: [-2.6, 0.2, 0.3],
      spin: [0, TURN * 0.92, 0] },
    { hip: [0, -0.3, 0], chest: [0.2, 0.5, -0.2], handL: [1.6, 0.2, 0.2], handR: [-2.3, -0.4, 0.6],
      spin: [0, TURN, 0] }, { through: true }],
  wallJab: [{ chest: [0, -0.6, 0], handR: [-2.2, 1.0, -0.8] }, { chest: [0.1, 0.45, 0], handR: [-0.7, 0.5, 2.8] },
    { chest: [0.1, 0.7, 0], handR: [0.2, 0.1, 2.4] }],
  tearDown: [{ hip: [0, 0.1, -0.3], handL: [0.8, 1.3, 1.0], handR: [-1.0, 2.8, 0.9] },
    { hip: [0, -0.3, -0.7], hipRot: [0.2, 0, 0], chest: [0.6, 0, 0], handL: [0.6, -0.1, 1.3],
      handR: [-0.8, -0.3, 2.5] },
    { hip: [0, -0.3, -0.6], chest: [0.8, 0, 0], handL: [0.6, -1.0, 1.0], handR: [-0.8, -1.6, 1.5] }],
});

export const ATTACKS = { ...GROUND, ...AIR, airJab: lifted(GROUND.chainWhip, LEGS),
  airCross: lifted(GROUND.chainBack, LEGS), hoodSmash: GROUND.groundSlam };
