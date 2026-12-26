// Two sickles, an off-beat stance and a wheel that never quite settles.
import { RIG } from '../../config/rigs/lowblow.js';
import { drill } from '../../vehicles/road/drill.js';
import { AT, pose } from '../pose.js';
import { strikes } from '../strikes.js';
import { createStyle } from './style.js';

const GUARD = pose({
  hip: [0.11, -0.48, 0], hipRot: [0.13, 0.18, 0.08], chest: [0.02, -0.49, -0.12], head: [-0.03, 0.14],
  handL: [1.23, -0.03, 1.38], handR: [-0.94, -0.97, 0.76], elbowL: 0.91, elbowR: 0.54,
  footL: [0.68, 0, 0.61, 0], footR: [-0.68, 0, -0.56, 0], plant: 1,
});
const CATCH = pose({ handL: [0.81, 0.58, 1.03], handR: [-0.66, 0.51, 1.11] }, GUARD);
const WIND = pose({ hip: [0.16, -0.87, 0], chest: [0.13, -0.61, 0], handR: [-0.82, -1.23, -0.38] }, GUARD);
const RISE = pose({ hip: [0, -0.02, 0.35], handL: [1.36, -1.4, 0.32], handR: [-0.14, 1.28, 1.16] }, GUARD);
const SPIN = pose({ hip: [-0.22, -1.05, 0.15], chest: [0.41, 0.9, 0.48], plant: 0,
  handL: [1, -0.85, 0.16], handR: [-0.75, -1.33, 0.11], footR: [-0.67, 0.44, 2.37, -0.32] }, GUARD);
const BACK = pose({ hip: [0, -0.6, 0.28], handL: [1.5, -0.37, -0.36], handR: [-1.5, -0.58, -0.26] }, GUARD);

const attacks = strikes(GUARD, {
  jab: [CATCH, { handL: [0.45, -0.11, 1.82], chest: [0.27, -0.18, 0] }, BACK],
  straight: [WIND, RISE, CATCH],
  uppercut: [CATCH, { handL: [0.12, 0.13, 1.49], handR: [-0.12, -0.37, 1.57] }, RISE],
  sweep: [WIND, SPIN, { spin: [0, 6.28, 0] }, { through: true }],
  fallingSlam: [RISE, { footL: [0.07, 1.42, 0.8, 0.68], footR: [-0.34, -0.41, 1.35, 1], plant: 0 },
    WIND, { landing: SPIN }],
});

function bounce(out, time, amount) {
  const beat = Math.sin(9.5 * time) * amount;
  out[AT.hip + 1] += beat * 0.24;
  out[AT.chest + 2] -= beat * 0.22;
  out[AT.handR + 1] += beat * 0.55;
}

export const STYLE = createStyle('lowblow', RIG, {
  base: { GUARD, BRACE: CATCH, SHOW_OFF: RISE, DASH: BACK, RUN: BACK, HARD_LANDING: WIND },
  attacks, idle: { pace: 6.7, bob: 0.1, sway: 0.12, beat: bounce },
  gait: { bounce: 0.23, hips: 0.19, roll: 0.23, arms: 0.48, lean: 0.19 },
  ...drill('lowblow', GUARD, attacks, ['sweep', 'jab', 'straight', 'uppercut', 'fallingSlam']),
});
