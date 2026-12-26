// Grounded, economy of motion, and a single long cut from right to left.
import { RIG } from '../../config/rigs/frostbite.js';
import { execution, plunge } from '../../vehicles/polar/kata.js';
import { AT, pose } from '../pose.js';
import { strikes } from '../strikes.js';
import { createStyle } from './style.js';

const GUARD = pose({
  hip: [0, -0.11, 0], hipRot: [0.037, -0.1, 0], chest: [0.052, 0.02, 0], head: [0.041, 0],
  handL: [1.17, -0.97, 0.481], handR: [-1.18, -0.72, 0.88], elbowL: 0.64, elbowR: 0.48,
  footL: [0.62, 0, 0.43, 0], footR: [-0.61, 0, -0.41, 0], plant: 1,
});

const high = { handR: [-0.55, 1.94, 0.15], handL: [0.165, 1.46, 0.61] };
const brace = { handL: [0.64, 0.36, 1.24], handR: [-1.35, -0.11, 0.11] };
const low = { handL: [0.254, -0.45, 1.14], handR: [-0.41, -0.74, 1.425] };
const slash = { handL: [1.13, 0.12, 0.43], handR: [-0.401, 0.09, 1.855] };

const attacks = strikes(GUARD, {
  jab: [brace, { ...slash, chest: [0.21, 0.32, 0], hip: [0, -0.19, 0.26] }, { ...low, chest: [0.16, 0.49, 0] }],
  straight: [
    { ...high, chest: [-0.23, -0.25, 0.12] },
    { ...slash, handL: [0.21, 0.48, 1.297], hip: [0, -0.421, 0.361], chest: [0.4, 0.33, 0] },
    { ...low, chest: [0.405, 0.301, 0] },
  ],
  uppercut: [
    { ...low, hip: [0, -0.651, -0.32], chest: [0.42, -0.436, 0] },
    { handR: [-0.337, 1.431, 1.411], handL: [1.22, 0.32, -0.04], chest: [-0.24, 0.53, 0] }, high,
  ],
  sweep: [
    { ...brace, handR: [-2.37, -0.43, 0.01], chest: [0.26, -0.85, 0] },
    { ...low, chest: [0.41, 0.42, 0.131], hip: [0, -0.48, 0.413] },
    { ...slash, handR: [0.296, -0.23, 1.01], chest: [0.33, 0.86, 0] },
  ],
  fallingSlam: plunge(GUARD, high, slash, low),
});

function inspect(out, t, n) {
  const pause = n * Math.max(0, Math.sin(t * 1.86)) ** 3;
  out[AT.handR + 1] += pause * 0.3;
  out[AT.head + 1] -= pause * 0.22;
}

const SHOW_OFF = pose({ ...high, handR: [-1.74, 1.95, 0.069], handL: [1.45, -0.6, -0.5] }, GUARD);
const BRACE = pose({ ...brace, chest: [0.21, -0.44, -0.16], hip: [0, -0.52, 0] }, GUARD);
export const STYLE = createStyle('frostbite', RIG, {
  base: { GUARD, SHOW_OFF, BRACE }, attacks, climbBack: 0.28,
  finish: execution([GUARD, BRACE, attacks.sweep.hit, attacks.uppercut.hit, SHOW_OFF, attacks.straight.follow], 0.21),
  gait: { bounce: 0.128, twist: 0.227, lift: 0.74, arms: 0.45, roll: 0.064 },
  idle: { pace: 1.99, bob: 0.031, sway: 0.029, beat: inspect },
});
