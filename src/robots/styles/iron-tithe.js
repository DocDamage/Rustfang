// Leads with a vault door. Only the right hand ever leaves his guard to collect.
import { RIG } from '../../config/rigs/iron-tithe.js';
import { drill } from '../../vehicles/road/drill.js';
import { AT, pose } from '../pose.js';
import { strikes } from '../strikes.js';
import { createStyle } from './style.js';

const GUARD = pose({
  hip: [0, -0.19, 0], hipRot: [0.04, -0.09, 0], chest: [0.046, -0.17, 0], head: [0, 0.11],
  handL: [1.17, -0.69, 1.21], handR: [-1.41, -1.09, 0.62], elbowL: 0.98, elbowR: 0.65,
  footL: [0.72, 0, 0.46, 0], footR: [-0.76, 0, -0.4, 0], plant: 1,
});

const BRACE = pose({ hip: [0, -0.49, 0], handL: [0.22, 0.12, 1.61], elbowL: 1.45 }, GUARD);
const BASH = pose({ hip: [0, -0.39, 0.59], chest: [0.16, -0.58, 0], handL: [0.68, 0.1, 2.02] }, GUARD);
const LIFT = pose({ chest: [-0.16, 0, 0], handL: [1.48, -0.86, 0.41], handR: [-1.08, 1.68, 0.46] }, GUARD);
const CUT = pose({ hip: [0, -0.41, 0.5], chest: [0.18, 0.25, 0],
  handL: [1.11, -0.71, 0.44], handR: [-0.53, -0.91, 1.35] }, GUARD);
const WIND = pose({ hip: [0.13, -0.38, -0.22], handR: [-1.64, -0.61, -0.99] }, GUARD);

const attacks = strikes(GUARD, {
  jab: [WIND, { handR: [-0.76, -0.42, 1.72], chest: [0.1, 0.41, 0] }, CUT],
  straight: [LIFT, CUT, { hip: [0, -0.59, 0.45], handR: [-0.22, -1.48, 0.97] }],
  uppercut: [BRACE, BASH, LIFT],
  sweep: [WIND, BASH, BRACE],
  fallingSlam: [LIFT, CUT, WIND, { landing: CUT }],
});

function audit(out, time, amount) {
  const lean = Math.sin(Math.min(time * 2.5, Math.PI)) * amount;
  out[AT.chest] += 0.34 * lean;
  out[AT.head] += 0.21 * lean;
}

export const STYLE = createStyle('iron-tithe', RIG, {
  base: { GUARD, BRACE, RUN: WIND, DASH: BASH, SHOW_OFF: GUARD, HARD_LANDING: CUT,
    ROAR_WIND: LIFT, ROAR: CUT },
  attacks, climbBack: 0.52, idle: { pace: 2.36, bob: 0.033, sway: 0.028, beat: audit },
  gait: { bounce: 0.11, roll: 0.05, lean: 0.08, arms: 0.28, lift: 0.85 },
  ...drill('iron-tithe', GUARD, attacks, ['sweep', 'jab', 'uppercut', 'fallingSlam', 'straight']),
});
