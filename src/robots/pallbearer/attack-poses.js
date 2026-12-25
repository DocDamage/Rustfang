// Pallbearer reaps. The claw pokes and rakes; the scythe comes from a long way off and takes its time getting there.
// The right forearm carries the scythe, so where that hand goes the blade follows.
import { pose } from '../pose.js';
import { lifted, strikes, TURN } from '../strikes.js';
import { GUARD } from './guard.js';

const LEGS = { footL: [0.28, 0.55, 0.1, 0.8], footR: [-0.28, 0.75, -0.3, 1.0], plant: 0 };
const LONG = { footL: [0.36, 0, 1.25, 0], footR: [-0.38, 0.05, -1.15, 0.55], plant: 0 };

const GROUND = strikes(GUARD, {
  jab: [{ chest: [0.3, 0.35, 0], handL: [0.9, -0.1, -0.1], elbowL: 0.8 },
    { hip: [0, -0.26, 0.3], chest: [0.42, -0.55, 0], head: [0, 0.35], handL: [0.25, 0.2, 2.05], elbowL: 0 },
    { hip: [0, -0.24, 0.2], chest: [0.4, -0.3, 0], handL: [0.5, -0.1, 1.5] }],
  // The iron foot of the pole, straight in.
  cross: [{ chest: [0.26, -0.55, 0], handR: [-1.0, 0.05, -0.4], elbowR: 0.6 },
    { hip: [0, -0.28, 0.42], chest: [0.4, 0.5, 0], handR: [-0.35, 0.2, 1.95], handL: [1.2, -0.5, -0.2], elbowR: 0 },
    { hip: [0, -0.26, 0.3], chest: [0.4, 0.35, 0], handR: [-0.6, 0, 1.5], handL: [1.2, -0.6, 0] }],
  hook: [{ hip: [0, -0.3, 0], chest: [0.3, 0.75, 0.1], handL: [1.6, 0.6, -0.5], elbowL: 0.5 },
    { hip: [0, -0.36, 0.3], chest: [0.44, -0.4, -0.1], handL: [0.1, 0.2, 1.8], elbowL: 0.6 },
    { hip: [0, -0.36, 0.26], chest: [0.46, -0.9, -0.1], handL: [-0.7, -0.2, 1.3], elbowL: 0.9 }],
  // Both hands on the pole, right across the ground from one side of the road to the other.
  rushEnder: [{ hip: [0, -0.6, 0], hipRot: [0.14, -0.4, 0], chest: [0.5, -0.8, 0.1], handR: [-1.9, -0.35, -0.5],
    handL: [-0.6, -0.4, 0.8] },
  { hip: [0, -0.7, 0.3], hipRot: [0.2, 0.1, 0], chest: [0.56, 0.2, 0], handR: [-0.7, -0.8, 1.8],
    handL: [0.5, -0.8, 1.4], ...LONG },
  { hip: [0, -0.6, 0.26], hipRot: [0.16, 0.5, 0], chest: [0.5, 0.95, 0], handR: [1.0, -0.5, 1.3],
    handL: [1.5, -0.4, 0.2], ...LONG }],
  straight: [{ hip: [0, -0.4, -0.4], hipRot: [0, -0.5, 0], chest: [0.1, -0.7, 0], handR: [-1.5, 0.6, -0.9],
    handL: [0.6, 0.3, 1.2], elbowR: 0.4 },
  { hip: [0, -0.6, 0.6], hipRot: [0.24, 0.2, 0], chest: [0.5, 0.5, 0], handR: [-0.5, 0.25, 2.1],
    handL: [1.3, 0.2, -0.6], ...LONG },
  { hip: [0, -0.55, 0.4], hipRot: [0.2, 0.3, 0], chest: [0.5, 0.75, 0], handR: [0.4, -0.1, 1.6],
    handL: [1.3, 0, -0.5], ...LONG }],
  // The whole field at once.
  haymaker: [{ hip: [0, -0.7, -0.2], hipRot: [0.1, -0.7, 0], chest: [0.3, -1.05, 0.1], handR: [-1.7, 0.3, -1.1],
    handL: [-0.4, 0.1, 0.9], spin: [0, -0.5, 0] },
  { hip: [0, -0.5, 0.4], hipRot: [0.2, 0.2, 0], chest: [0.44, 0.4, 0], handR: [-1.2, 0.1, 1.7],
    handL: [1.2, 0.2, 0.8], spin: [0, TURN * 0.94, 0], ...LONG },
  { hip: [0, -0.5, 0.3], hipRot: [0.2, 0.6, 0], chest: [0.44, 1.0, 0], handR: [0.8, -0.2, 1.4],
    handL: [1.4, 0, -0.2], spin: [0, TURN, 0], ...LONG }, { through: true }],
  uppercut: [{ hip: [0, -0.95, 0], hipRot: [0.4, -0.3, 0], chest: [0.7, -0.4, 0], head: [-0.5, 0],
    handR: [-0.9, -1.35, 0.8], handL: [0.5, -1.2, 0.9] },
  { hip: [0, 0.12, 0.2], hipRot: [-0.1, 0.1, 0], chest: [-0.15, 0.1, 0], head: [-0.35, 0], handR: [-0.5, 1.65, 1.0],
    handL: [0.3, 1.3, 0.9], ...LONG },
  { hip: [0, 0.14, 0.1], chest: [-0.35, 0.2, 0], head: [-0.4, 0], handR: [-0.6, 1.95, -0.1], handL: [0.4, 1.6, 0.1],
    ...LONG }],
  guardBreak: [{ hip: [0, 0.06, -0.2], chest: [-0.1, -0.2, 0], handR: [-0.6, 1.8, -0.2], handL: [0.2, 1.5, 0.1] },
    { hip: [0, -0.5, 0.4], hipRot: [0.24, 0, 0], chest: [0.7, 0.1, 0], handR: [-0.4, 0.1, 2.0], handL: [0.3, 0, 1.6],
      ...LONG },
    { hip: [0, -0.6, 0.4], hipRot: [0.26, 0, 0], chest: [0.85, 0.1, 0], handR: [-0.4, -0.7, 1.7],
      handL: [0.3, -0.7, 1.3], ...LONG }],
  // The first cut of a new plot.
  groundSlam: [{ hip: [0, 0.3, 0], hipRot: [-0.1, 0, 0], chest: [-0.35, 0, 0], handR: [-0.35, 2.0, -0.1],
    handL: [0.35, 1.8, 0], footL: [0.3, 0.6, 0.2, 0.6], footR: [-0.3, 0.6, -0.3, 0.8], plant: 0 },
  { hip: [0, -0.95, 0.2], hipRot: [0.5, 0, 0], chest: [0.8, 0, 0], head: [-0.6, 0], handR: [-0.3, -1.0, 1.6],
    handL: [0.3, -1.0, 1.4], footL: [0.5, 0, 0.7, 0], footR: [-0.5, 0.1, -0.7, 0.5], plant: 0 },
  { hip: [0, -0.9, -0.1], hipRot: [0.4, 0, 0], chest: [0.7, 0, 0], head: [-0.55, 0], handR: [-0.3, -0.8, 1.1],
    handL: [0.3, -0.8, 0.9], footL: [0.5, 0, 0.7, 0], footR: [-0.5, 0.1, -0.7, 0.5], plant: 0 }],
  // Arrives claw first, feet not touching.
  lunge: [{ hip: [0, -0.4, 0], hipRot: [0.3, 0, 0], chest: [0.4, 0.4, 0], handL: [0.9, 0.1, 0.1] },
    { hip: [0, -0.3, 0.7], hipRot: [0.6, 0, 0], chest: [0.3, -0.4, 0], head: [-0.6, 0.2], handL: [0.2, 0.6, 2.0],
      handR: [-1.2, -0.2, -0.3], footL: [0.24, 0.6, -0.9, 1.1], footR: [-0.24, 0.7, -1.3, 1.2], plant: 0 },
    { hip: [0, -0.3, 0.5], hipRot: [0.45, 0, 0], chest: [0.3, -0.3, 0], head: [-0.5, 0.2], handL: [0.4, 0.3, 1.7],
      footL: [0.24, 0.4, -0.6, 1.0], footR: [-0.24, 0.5, -1.0, 1.1], plant: 0 }],
  sweep: [{ hip: [0, -1.0, 0], hipRot: [0.2, -0.3, 0], chest: [0.6, -0.8, 0], handR: [-1.9, -0.7, -0.4],
    handL: [-0.3, -0.6, 0.9], spin: [0, -0.5, 0] },
  { hip: [0, -1.05, 0], hipRot: [0.24, 0, 0], chest: [0.65, 0.2, 0], handR: [-1.3, -1.0, 1.4], handL: [0.6, -1, 1.2],
    spin: [0, TURN * 0.8, 0], footL: [0.6, 0, 0.5, 0], footR: [-0.6, 0, -0.6, 0.2], plant: 0 },
  { hip: [0, -0.9, 0], chest: [0.6, 0.7, 0], handR: [0.3, -0.8, 1.5], spin: [0, TURN, 0] }, { through: true }],
  // Held up there until it is quite clear what is going to happen.
  lastRites: [{ hip: [0, 0.2, -0.2], hipRot: [-0.12, -0.2, 0], chest: [-0.4, -0.2, 0], head: [0.5, 0.1],
    handR: [-0.5, 2.05, -0.4], handL: [0.9, 0.3, 1.2] },
  { hip: [0, -0.7, 0.5], hipRot: [0.4, 0, 0], chest: [0.9, 0.2, 0], head: [-0.6, 0], handR: [-0.3, -0.3, 2.0],
    handL: [1.2, -0.2, -0.5], ...LONG },
  { hip: [0, -0.8, 0.4], hipRot: [0.4, 0, 0], chest: [0.95, 0.3, 0], head: [-0.6, 0], handR: [-0.2, -1.1, 1.5],
    handL: [1.2, -0.4, -0.5], ...LONG }],
  behindYou: [{ hip: [0, -0.5, 0], hipRot: [0.1, -0.5, 0], chest: [0.3, -0.95, 0], head: [0, 0.6],
    handR: [-1.95, 0.5, -0.5], handL: [0.4, 0.2, 1.3] },
  { hip: [0, -0.4, 0.4], hipRot: [0.2, 0.2, 0], chest: [0.3, 0.4, 0], handR: [-0.4, 0.55, 2.0],
    handL: [1.5, 0.3, 0], ...LONG },
  { hip: [0, -0.4, 0.3], hipRot: [0.2, 0.6, 0], chest: [0.3, 1.05, 0], handR: [1.2, 0.4, 1.2],
    handL: [1.6, 0.2, -0.3], ...LONG }],
});

const AIR = strikes(pose(LEGS, GUARD), {
  spike: [{ chest: [-0.3, 0, 0], handR: [-0.4, 2.0, -0.3], handL: [0.4, 1.8, -0.2] },
    { hipRot: [0.5, 0, 0], chest: [0.8, 0, 0], handR: [-0.35, 0, 2.0], handL: [0.3, 0, 1.7] },
    { hipRot: [0.5, 0, 0], chest: [0.95, 0, 0], handR: [-0.35, -1.2, 1.2], handL: [0.3, -1.2, 1.0] }],
  // Lowered in on ropes, and then not on ropes.
  fallingSlam: [{ hip: [0, 0.1, 0], chest: [0.1, 0, 0], head: [0.5, 0], handR: [-1.5, 1.2, 0.2],
    handL: [1.5, 1.2, 0.2], footL: [0.16, 0.2, 0, 0.9], footR: [-0.16, 0.2, 0, 0.9] },
  { hip: [0, 0.1, 0], hipRot: [0.2, 0, 0], chest: [0.5, 0, 0], head: [0.3, 0], handR: [-0.35, 1.9, 0.4],
    handL: [0.35, 1.8, 0.4], footL: [0.18, 0, 0.1, 0.9], footR: [-0.18, 0, 0.1, 0.9] }, GROUND.groundSlam.follow,
  { landing: GROUND.groundSlam.hit }],
  // The cloak goes round first, and there are nails in the hem.
  spinKick: [{ hip: [0, -0.5, 0], chest: [0.3, -0.7, 0], handR: [-1.2, 0.2, 0.2], handL: [0.6, 0.2, 0.8],
    spin: [0, -0.7, 0] },
  { hip: [0, -0.2, 0], hipRot: [0.1, 0, 0.2], chest: [0.1, 0, 0], handR: [-1.95, 0.4, 0.2], handL: [1.95, 0.4, 0.2],
    spin: [0, TURN * 0.9, 0] },
  { hip: [0, -0.3, 0], chest: [0.3, 0.3, 0], handR: [-1.6, 0, 0.6], handL: [1.6, 0, 0.6], spin: [0, TURN * 1.98, 0] },
  { through: true }],
  wallJab: [{ chest: [0, -0.6, 0], handL: [0.8, 0.9, 0.9], handR: [-1.7, 0.6, -0.4] },
    { chest: [0.1, 0.45, 0], handL: [0.8, 0.9, 0.9], handR: [-0.3, 0.3, 1.9] },
    { chest: [0.1, 0.8, 0], handL: [0.8, 0.9, 0.9], handR: [0.5, 0, 1.5] }],
  tearDown: [{ hip: [0, 0.2, -0.3], handL: [0.6, 1.5, 0.9], handR: [-0.6, 1.8, 0.6] },
    { hip: [0, -0.3, -0.7], hipRot: [0.2, 0, 0], chest: [0.7, 0, 0], handL: [0.4, -0.2, 1.5],
      handR: [-0.4, -0.4, 1.8] },
    { hip: [0, -0.3, -0.6], chest: [0.85, 0, 0], handL: [0.4, -1.2, 1.0], handR: [-0.4, -1.3, 1.2] }],
});

export const ATTACKS = { ...GROUND, ...AIR, airJab: lifted(GROUND.jab, LEGS), airCross: lifted(GROUND.behindYou, LEGS),
  hoodSmash: GROUND.guardBreak };
