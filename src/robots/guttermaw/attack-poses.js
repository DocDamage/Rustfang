// Guttermaw fights like something eating off the floor: low, sideways, both brushes going, and his face goes first.
import { pose } from '../pose.js';
import { lifted, strikes, TURN } from '../strikes.js';
import { GUARD } from './guard.js';

const LEGS = { footL: [0.6, 0.6, 0.2, 0.4], footR: [-0.6, 0.5, -0.25, 0.7], plant: 0 };
const WIDE = { footL: [0.95, 0, 0.75, 0], footR: [-0.95, 0.04, -0.75, 0.4], plant: 0 };

const GROUND = strikes(GUARD, {
  // Scrubs rather than punches: each brush goes round the outside and in.
  jab: [{ chest: [0.45, 0.5, 0.1], handL: [1.9, 0.1, 0.5] },
    { hip: [0, -0.2, 0.3], chest: [0.4, -0.4, -0.1], handL: [0.5, 0.1, 1.95], elbowL: 0.2 },
    { hip: [0, -0.2, 0.2], chest: [0.4, -0.6, -0.1], handL: [0.0, -0.1, 1.7] }],
  cross: [{ chest: [0.45, -0.6, -0.1], handR: [-1.9, 0.1, 0.4] },
    { hip: [0, -0.2, 0.35], chest: [0.4, 0.45, 0.1], handR: [-0.45, 0.1, 1.95], elbowR: 0.2 },
    { hip: [0, -0.2, 0.25], chest: [0.4, 0.7, 0.1], handR: [0.1, -0.1, 1.7] }],
  // Both at once, from one side to the other.
  hook: [{ hip: [0.1, -0.35, 0], chest: [0.4, 0.9, 0.2], handL: [1.7, 0.2, 0.3], handR: [0.5, -0.1, 1.5] },
    { hip: [0, -0.35, 0.3], chest: [0.4, -0.1, 0], handL: [0.8, 0, 1.9], handR: [-0.8, 0, 1.9] },
    { hip: [-0.1, -0.35, 0.2], chest: [0.4, -0.95, -0.2], handL: [-0.3, -0.1, 1.6], handR: [-1.8, 0.1, 0.4] }],
  // Head down and shoves along the gutter.
  rushEnder: [{ hip: [0, -0.55, -0.35], hipRot: [0.4, 0, 0], chest: [0.5, 0, 0], handL: [1.3, -0.5, 0.7],
    handR: [-1.3, -0.5, 0.7] },
  { hip: [0, -0.55, 0.8], hipRot: [0.6, 0, 0], chest: [0.25, 0, 0], head: [-0.6, 0], handL: [0.85, 0, 1.95],
    handR: [-0.85, 0, 1.95], ...WIDE },
  { hip: [0, -0.55, 0.65], hipRot: [0.55, 0, 0], chest: [0.3, 0, 0], head: [-0.5, 0], handL: [1.2, -0.2, 1.6],
    handR: [-1.2, -0.2, 1.6], ...WIDE }],
  // The neck is much longer than anybody expects.
  straight: [{ hip: [0, -0.35, -0.5], hipRot: [0.1, 0, 0], chest: [0.1, 0, 0.1], head: [-0.6, 0],
    handL: [1.7, 0.2, 0.2],
    handR: [-1.7, 0.2, 0.2] },
  { hip: [0, -0.35, 0.95], hipRot: [0.65, 0, 0], chest: [0.3, 0, -0.1], head: [-0.7, 0], handL: [1.5, -0.1, -0.7],
    handR: [-1.5, -0.1, -0.7], ...WIDE },
  { hip: [0, -0.4, 0.7], hipRot: [0.55, 0, 0], chest: [0.4, 0.3, 0], head: [-0.3, 0.4], handL: [1.5, -0.2, -0.3],
    handR: [-1.5, -0.2, -0.3], ...WIDE }],
  // Breathes in until he is bent over backwards, then all of it arrives at once.
  haymaker: [{ hip: [0, -0.3, -0.6], hipRot: [-0.15, 0, 0], chest: [-0.25, 0, 0], head: [-0.5, 0],
    handL: [1.9, 0.6, -0.2], handR: [-1.9, 0.6, -0.2] },
  { hip: [0, -0.5, 1.1], hipRot: [0.7, 0, 0], chest: [0.4, 0, 0], head: [-0.8, 0], handL: [0.55, 0.3, 1.95],
    handR: [-0.55, 0.3, 1.95], ...WIDE },
  { hip: [0, -0.55, 0.9], hipRot: [0.6, 0, 0], chest: [0.55, 0, 0], head: [-0.6, 0], handL: [0.8, -0.4, 1.8],
    handR: [-0.8, -0.4, 1.8], ...WIDE }],
  // Tips the bin.
  uppercut: [{ hip: [0, -0.6, 0.1], hipRot: [0.5, 0, 0], chest: [0.65, 0, 0], head: [-0.3, 0], handL: [0.6, -0.9, 1.4],
    handR: [-0.6, -0.9, 1.4] },
  { hip: [0, 0.2, 0.15], hipRot: [-0.1, 0, 0], chest: [-0.1, 0, 0], head: [-0.7, 0], handL: [0.65, 1.7, 1.3],
    handR: [-0.65, 1.7, 1.3], ...WIDE },
  { hip: [0, 0.2, 0], hipRot: [-0.2, 0, 0], chest: [-0.35, 0, 0], head: [-0.7, 0], handL: [0.9, 2.1, 0.3],
    handR: [-0.9, 2.1, 0.3], ...WIDE }],
  guardBreak: [{ hip: [0, -0.1, -0.2], chest: [0.1, 0, 0], handL: [0.3, 1.8, 0.7], handR: [-0.3, 1.8, 0.7] },
    { hip: [0, -0.4, 0.45], hipRot: [0.4, 0, 0], chest: [0.5, 0, 0], head: [-0.4, 0], handL: [0.4, 0.2, 2.0],
      handR: [-0.4, 0.2, 2.0], ...WIDE },
    { hip: [0, -0.4, 0.4], hipRot: [0.4, 0, 0], chest: [0.5, 0, 0], head: [-0.5, 0], handL: [2.0, 0.2, 0.9],
      handR: [-2.0, 0.2, 0.9], ...WIDE }],
  // Up on his toes, and then he is a press.
  groundSlam: [{ hip: [0, 0.25, 0], hipRot: [-0.1, 0, 0], chest: [-0.2, 0, 0], head: [-0.3, 0], handL: [0.7, 2.1, 0.4],
    handR: [-0.7, 2.1, 0.4] },
  { hip: [0, -0.85, 0.3], hipRot: [0.7, 0, 0], chest: [0.6, 0, 0], head: [-0.3, 0], handL: [0.8, -0.6, 1.7],
    handR: [-0.8, -0.6, 1.7], ...WIDE },
  { hip: [0, -0.75, 0.1], hipRot: [0.6, 0, 0], chest: [0.6, 0, 0], head: [-0.5, 0], handL: [1.1, -0.6, 1.4],
    handR: [-1.1, -0.6, 1.4], ...WIDE }],
  lunge: [{ hip: [0, -0.4, 0], hipRot: [0.5, 0, 0], chest: [0.3, 0, 0], head: [-0.6, 0] },
    { hip: [0, -0.3, 0.8], hipRot: [0.95, 0, 0], chest: [0.1, 0, 0], head: [-0.95, 0], handL: [1.3, 0.3, -0.9],
      handR: [-1.3, 0.3, -0.9], footL: [0.6, 0.4, -0.7, 0.9], footR: [-0.6, 0.5, -1.0, 1.0], plant: 0 },
    { hip: [0, -0.35, 0.6], hipRot: [0.8, 0, 0], chest: [0.2, 0, 0], head: [-0.7, 0], handL: [1.4, 0, -0.4],
      handR: [-1.4, 0, -0.4], footL: [0.6, 0.3, -0.5, 0.8], footR: [-0.6, 0.4, -0.9, 0.9], plant: 0 }],
  // On his belly, round like a mop.
  sweep: [{ hip: [0, -0.75, 0], hipRot: [0.4, 0, 0], chest: [0.5, 0.6, 0], handL: [1.8, -0.7, 0.6],
    spin: [0, -0.5, 0] },
  { hip: [0, -0.85, 0], hipRot: [0.4, 0, 0], chest: [0.5, -0.2, 0], handL: [1.0, -0.7, 1.9], handR: [-1.9, -0.5, 0.5],
    spin: [0, TURN * 0.82, 0], ...WIDE },
  { hip: [0, -0.75, 0], chest: [0.5, -0.5, 0], handL: [0.4, -0.6, 1.8], spin: [0, TURN, 0], ...WIDE },
  { through: true }],
  // Leans in, and the brushes do the rest. Runs over itself for as long as the button is down.
  grind: [{ hip: [0, -0.35, 0.1], chest: [0.45, 0, 0], handL: [1.0, 0, 1.3], handR: [-1.0, 0, 1.3] },
    { hip: [0, -0.45, 0.6], hipRot: [0.5, 0, 0], chest: [0.35, 0, 0], head: [-0.5, 0], handL: [0.62, 0.15, 1.95],
      handR: [-0.62, 0.15, 1.95], ...WIDE },
    { hip: [0, -0.45, 0.6], hipRot: [0.5, 0, 0], chest: [0.35, 0, 0], head: [-0.5, 0], handL: [0.62, 0.15, 1.95],
      handR: [-0.62, 0.15, 1.95], ...WIDE }],
  // Down the hatch, once round on the spot, and out.
  garbageDisposal: [{ hip: [0, -0.5, -0.3], hipRot: [0.1, 0, 0], chest: [0.2, 0, 0], head: [-0.2, 0],
    handL: [0.4, 0.5, 1.5], handR: [-0.4, 0.5, 1.5], spin: [0, TURN * 0.6, 0] },
  { hip: [0, -0.3, 0.8], hipRot: [0.55, 0, 0], chest: [0.15, 0, 0], head: [-0.75, 0], handL: [1.8, 0.4, -0.3],
    handR: [-1.8, 0.4, -0.3], spin: [0, TURN, 0], ...WIDE },
  { hip: [0, -0.35, 0.6], hipRot: [0.5, 0, 0], chest: [0.3, 0, 0], head: [-0.6, 0], handL: [1.8, 0, 0],
    handR: [-1.8, 0, 0], spin: [0, TURN, 0], ...WIDE }, { through: true }],
  // Mouth straight up like a drain that points the wrong way, then a clap that ends on the floor.
  bulkPickup: [{ hip: [0, -0.5, -0.1], hipRot: [-0.25, 0, 0], chest: [-0.4, 0, 0], head: [-0.8, 0],
    handL: [1.7, 1.2, 0.5], handR: [-1.7, 1.2, 0.5] },
  { hip: [0, -0.4, 0.3], hipRot: [0.4, 0, 0], chest: [0.5, 0, 0], head: [-0.2, 0], handL: [0.25, 0.9, 1.75],
    handR: [-0.25, 0.9, 1.75], ...WIDE },
  { hip: [0, -0.8, 0.2], hipRot: [0.6, 0, 0], chest: [0.7, 0, 0], head: [-0.4, 0], handL: [0.4, -0.7, 1.8],
    handR: [-0.4, -0.7, 1.8], ...WIDE }],
});

const AIR = strikes(pose(LEGS, GUARD), {
  spike: [{ chest: [-0.1, 0, 0], handL: [0.6, 1.9, 0.5], handR: [-0.6, 1.9, 0.5] },
    { hipRot: [0.7, 0, 0], chest: [0.5, 0, 0], handL: [0.4, 0.3, 1.95], handR: [-0.4, 0.3, 1.95] },
    { hipRot: [0.9, 0, 0], chest: [0.6, 0, 0], handL: [0.6, -0.7, 1.7], handR: [-0.6, -0.7, 1.7] }],
  // Comes down mouth first.
  fallingSlam: [{ hip: [0, 0.1, 0], hipRot: [0.2, 0, 0], handL: [1.9, 0.9, 0.2], handR: [-1.9, 0.9, 0.2] },
    { hipRot: [1.5, 0, 0], chest: [0.1, 0, 0], head: [-0.4, 0], handL: [1.7, 0.3, 0.3], handR: [-1.7, 0.3, 0.3],
      footL: [0.6, 1.4, -0.6, 1.1], footR: [-0.6, 1.4, -0.7, 1.1] }, GROUND.groundSlam.follow,
    { landing: GROUND.groundSlam.hit }],
  spinKick: [{ hip: [0, -0.4, 0], handL: [1.2, 0, 0.8], handR: [-1.2, 0, 0.8], spin: [0, -0.6, 0] },
    { hip: [0, -0.3, 0], chest: [0.2, 0, 0], handL: [2.1, 0.3, 0.5], handR: [-2.1, 0.3, 0.5],
      spin: [0, TURN * 0.92, 0] },
    { hip: [0, -0.3, 0], handL: [2.0, 0, 0.5], handR: [-2.0, 0, 0.5], spin: [0, TURN, 0] }, { through: true }],
  wallJab: [{ chest: [0, -0.6, 0], handR: [-1.9, 0.6, -0.4] }, { chest: [0.1, 0.5, 0], handR: [-0.5, 0.4, 1.95] },
    { chest: [0.1, 0.7, 0], handR: [0, 0, 1.7] }],
  tearDown: [{ hip: [0, 0.1, -0.2], handL: [0.6, 1.5, 1.0], handR: [-0.6, 1.5, 1.0] },
    { hip: [0, -0.3, -0.7], hipRot: [0.3, 0, 0], chest: [0.6, 0, 0], handL: [0.6, 0, 1.5], handR: [-0.6, 0, 1.5] },
    { hip: [0, -0.3, -0.6], chest: [0.8, 0, 0], handL: [0.7, -0.8, 1.2], handR: [-0.7, -0.8, 1.2] }],
});

export const ATTACKS = { ...GROUND, ...AIR, airJab: lifted(GROUND.jab, LEGS), airCross: lifted(GROUND.cross, LEGS),
  hoodSmash: GROUND.straight };
