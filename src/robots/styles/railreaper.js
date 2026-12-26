// The switchstaff tracks the exact midpoint and angle between both palms.
import { RIG } from '../../config/rigs/railreaper.js';
import { drill } from '../../vehicles/road/drill.js';
import { AT, pose } from '../pose.js';
import { strikes } from '../strikes.js';
import { createStyle } from './style.js';

const GUARD = pose({
  hip: [0, -0.38, 0], hipRot: [0.14, -0.25, 0], chest: [0, 0.11, 0], head: [0.02, 0.12],
  handL: [0.92, -0.84, 1.28], handR: [-0.71, -0.24, 1.31], elbowL: 0.97, elbowR: 0.85,
  footL: [0.74, 0, 0.64, 0], footR: [-0.8, 0, -0.66, 0], plant: 1,
});

const LOW = pose({ hip: [0, -0.7, 0.12], handL: [0.54, -0.96, 1.21], handR: [-0.41, -0.68, 1.42] }, GUARD);
const POINT = pose({ hip: [0, -0.52, 0.6], handL: [0.4, 0.08, 0.86], handR: [-0.23, 0.01, 1.82] }, GUARD);
const SWEEP = pose({ chest: [0.17, 0.47, 0], handL: [0.56, -0.2, 1.82], handR: [-0.97, -0.23, 1.23] }, GUARD);
const HIGH = pose({ chest: [-0.21, -0.11, 0], handL: [0.74, 0.82, 1.44], handR: [-0.82, 1.4, 1.15] }, GUARD);
const SPIKE = pose({ hip: [0, -0.8, 0.44], handL: [0.26, -1.15, 1.01], handR: [0.02, 0.3, 1.55] }, GUARD);

const attacks = strikes(GUARD, {
  jab: [GUARD, POINT, LOW],
  straight: [LOW, SWEEP, { chest: [0.16, 1.2, 0], handR: [0.35, -0.34, 1.22] }],
  uppercut: [SPIKE, HIGH, POINT],
  sweep: [SWEEP, POINT, SPIKE],
  fallingSlam: [HIGH, SPIKE, LOW, { landing: SPIKE }],
});

function watch(out, time, amount) {
  out[AT.head] += Math.max(0, Math.sin(time * 3)) * 0.58 * amount;
  out[AT.handR + 1] += Math.min(0.6, time) * amount;
}

export const STYLE = createStyle('railreaper', RIG, {
  base: { GUARD, RUN: LOW, DASH: POINT, SHOW_OFF: GUARD, BRACE: SWEEP, SKATE: LOW },
  attacks, climbBack: 0.23, idle: { pace: 3.3, beat: watch, sway: 0.047 },
  gait: { arms: 0.16, roll: 0.12, bounce: 0.08, lean: 0.19 },
  ...drill('railreaper', GUARD, attacks, ['jab', 'sweep', 'straight', 'fallingSlam', 'uppercut']),
});
