// No Contest: a punch that never comes, a foot that does, two pipes set down quite gently, a moment to think, and both.
import { smooth } from '../../core/maths.js';
import { mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './guard.js';

const own = (fields) => reaching(fields, GUARD);
const WIDE = { footL: [0.6, 0, 0.75, 0], footR: [-0.6, 0, -0.75, 0], plant: 0 };
const { haymaker, sweep, double_barrel: barrels } = ATTACKS;
// The fist stops a hand's breadth short, and he waits for them to finish flinching.
const FEINT = own({ hip: [0, -0.35, 0.3], hipRot: [0.12, 0.1, 0], chest: [0.08, 0.3, 0], right: [-0.05, 3.5, 1.6],
  left: [0.9, 2.4, -0.2] });
const SET = own({ hip: [0, -0.5, 0.2], hipRot: [0.12, 0, 0], chest: [0.1, 0, 0], left: [0.28, 2.9, 1.65],
  right: [-0.28, 2.9, 1.65], elbowL: 0.7, elbowR: 0.7, ...WIDE });
const LOOK = own({ hip: [0, -0.5, 0.2], hipRot: [0.12, 0, 0], chest: [0.1, 0, 0], head: [0.05, 0.8],
  left: [0.28, 2.9, 1.65], right: [-0.28, 2.9, 1.65], elbowL: 0.7, elbowR: 0.7, ...WIDE });
const FIRED = own({ hip: [0, -0.4, 0.05], hipRot: [-0.06, 0, 0], chest: [-0.12, 0, 0], head: [0.1, 0],
  left: [0.4, 3.4, 1.45], right: [-0.4, 3.4, 1.45], elbowL: 0.9, elbowR: 0.9, ...WIDE });

const BEATS = [[GUARD, haymaker.wind, FEINT], [FEINT, sweep.wind, sweep.hit], [GUARD, barrels.wind, SET],
  [SET, LOOK, SET], [SET, SET, FIRED]];

export function finish(out, s, f, beat, k) {
  const [from, wind, hit] = BEATS[beat];
  if (k < 0.55) mixPose(out, from, wind, smooth(k / 0.55));
  else mixPose(out, wind, hit, ((k - 0.55) / 0.45) ** 2);
  return beat === 1 ? 45 : 100;
}
