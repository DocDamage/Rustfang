// A narrow stroke, interrupted just long enough to be read as a mistake, with a longer second blade behind it.
import { RIG } from '../../config/rigs/prismwrit.js';
import { execution, plunge } from '../../vehicles/polar/kata.js';
import { AT, pose } from '../pose.js';
import { strikes } from '../strikes.js';
import { createStyle } from './style.js';

const GUARD = pose({
  hip: [0, -0.093, 0], hipRot: [0.026, -0.074, 0], chest: [0.01, 0.067, 0], head: [0.074, 0],
  handL: [1.367, -1.143, 0.055], handR: [-1.28, -1.112, 0.157], elbowL: 0.15, elbowR: 0.166,
  footL: [0.6, 0, 0.3, 0], footR: [-0.52, 0, -0.39, 0], plant: 1,
});

const shut = { handL: [0.141, 0.28, 0.946], handR: [-0.172, 0.75, 1.139] };
const open = { handL: [1.5, 1.676, 0.471], handR: [-1.596, -0.551, 0.528] };
const thrust = { handL: [0.441, 0.413, 1.873], handR: [-0.24, 0.299, 1.708] };
const ring = { handL: [2.198, 0.411, 0.014], handR: [-2.01, 0.67, 0.08] };
const split = { handL: [1.377, -0.435, 1.013], handR: [-1.107, -0.627, 1.233] };

const attacks = strikes(GUARD, {
  jab: [shut, { ...thrust, handR: [-1.04, -0.745, 0.252], chest: [0.086, -0.38, 0] }, open],
  straight: [
    { ...open, chest: [-0.12, -0.66, -0.08] },
    { ...shut, handR: [-0.086, 0.688, 1.746], hip: [0, -0.214, 0.442], chest: [0.157, 0.4, -0.085] }, ring,
  ],
  uppercut: [
    { ...split, chest: [0.31, -0.593, 0], hip: [0, -0.619, -0.158] },
    { ...open, handR: [-0.57, 1.622, 1.337], hip: [0, 0.149, 0.29], chest: [-0.159, 0.458, 0] }, shut,
  ],
  sweep: [
    { ...shut, chest: [0.441, 0.088, 0] },
    { ...thrust, hip: [0, -0.529, 0.764], chest: [0.513, 0, 0], jetL: 1, jetR: 1 },
    { ...ring, hip: [0, -0.2, 0.337] },
  ],
  fallingSlam: plunge(GUARD, open, thrust, split),
});

function revise(out, t, n) {
  const snap = n * Math.max(0, Math.sin(t * 1.535)) ** 12;
  out[AT.handL] += 0.213 * snap;
  out[AT.chest + 1] += 0.097 * snap;
  out[AT.head + 1] -= 0.442 * snap;
}

const SHOW_OFF = pose(open, GUARD);
const BRACE = pose({ ...shut, chest: [0.021, -0.231, 0.019] }, GUARD);
const DASH = pose({ ...ring, chest: [0.632, 0, 0], hip: [0, -0.429, 0.325] }, GUARD);
const HOVER = pose({ ...ring, footL: [0.39, 0.2, 0.04, 0.4], footR: [-0.26, 0.33, -0.21, 0.61], plant: 0 }, GUARD);
export const STYLE = createStyle('prismwrit', RIG, {
  base: { GUARD, SHOW_OFF, BRACE, DASH, HOVER }, attacks, climbBack: 0.17,
  finish: execution([GUARD, attacks.sweep.hit, attacks.straight.follow, SHOW_OFF, BRACE, attacks.straight.hit], 0.721),
  gait: { bounce: 0.082, twist: 0.143, lift: 0.56, arms: 0.36, roll: 0.022 },
  idle: { pace: 1.536, bob: 0.026, sway: 0.028, beat: revise },
});
