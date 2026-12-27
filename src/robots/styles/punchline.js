// A clown's boxing: every punch is wound up where the back row can see it, and the spring does the rest.
import { RIG } from '../../config/rigs/punchline.js';
import { drill } from '../../vehicles/road/drill.js';
import { AT, pose } from '../pose.js';
import { strikes } from '../strikes.js';
import { createStyle } from './style.js';

const GUARD = pose({
  hip: [0, -0.24, 0], hipRot: [0.08, 0.14, 0], chest: [0.08, -0.24, 0], head: [0.02, 0.1],
  handL: [1.34, -0.42, 0.94], handR: [-1.22, -0.5, 0.72], elbowL: 0.72, elbowR: 0.66,
  footL: [0.72, 0, 0.36, 0], footR: [-0.72, 0, -0.38, 0], plant: 1,
});
const COIL = pose({ hip: [0, -0.4, -0.2], chest: [-0.06, -0.68, 0], handR: [-1.2, -0.12, -0.42] }, GUARD);
const POP = pose({ hip: [0, -0.3, 0.4], chest: [0.2, 0.6, 0], handR: [-0.28, 0.1, 1.72] }, GUARD);
const BOW = pose({ chest: [0.42, 0, 0], head: [0.2, 0], handL: [1.5, 0.3, 0.3], handR: [-0.5, -0.5, 0.94] }, GUARD);
const wide = { chest: [-0.16, 0, 0], handL: [1.74, 0.74, 0.3], handR: [-1.74, 0.74, 0.3] };
const OPEN = pose(wide, GUARD);

const attacks = strikes(GUARD, {
  jab: [
    { handL: [1.1, -0.1, 0.2], chest: [0.04, 0.3, 0] },
    { handL: [0.34, 0.06, 1.74], chest: [0.14, -0.4, 0] }, { handL: [0.8, -0.2, 1.1] },
  ],
  straight: [COIL, POP, { handR: [-0.7, 0.2, 1.04], chest: [0.08, 0.3, 0] }],
  uppercut: [
    { hip: [0, -0.72, 0], chest: [0.34, -0.5, 0], handR: [-0.8, -1.24, 0.3] },
    { hip: [0, 0.06, 0.3], chest: [-0.14, 0.42, 0], handR: [-0.3, 1.2, 1.12] }, OPEN,
  ],
  sweep: [
    { chest: [0.1, 0.9, 0], handL: [1.66, -0.3, -0.36] },
    { chest: [0.22, -0.76, 0], handL: [0.1, -0.16, 1.66], hip: [0, -0.46, 0.24] },
    { chest: [0.1, -1, 0], handL: [-0.46, -0.1, 1.2] },
  ],
  fallingSlam: [
    { ...wide, plant: 0 },
    { hip: [0, -0.8, 0.2], chest: [0.6, 0, 0], handL: [0.5, -0.9, 1.4], handR: [-0.5, -0.9, 1.4] }, BOW,
  ],
});

function bounce(out, time, amount) {
  const beat = Math.sin(6.2 * time) * amount;
  out[AT.hip + 1] += Math.abs(beat) * 0.16;
  out[AT.handL + 1] += beat * 0.2;
  out[AT.handR + 1] -= beat * 0.2;
  out[AT.head + 1] += Math.sin(1.55 * time) * amount * 0.3;
}

export const STYLE = createStyle('punchline', RIG, {
  base: { GUARD, BRACE: COIL, SHOW_OFF: OPEN, DASH: POP, HARD_LANDING: BOW },
  attacks, idle: { pace: 5.2, bob: 0.08, sway: 0.09, beat: bounce },
  gait: { bounce: 0.24, hips: 0.12, roll: 0.17, arms: 0.44, lift: 0.5 },
  ...drill('punchline', GUARD, attacks, ['jab', 'straight', 'sweep', 'uppercut', 'straight']),
});
