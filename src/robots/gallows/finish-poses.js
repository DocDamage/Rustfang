// Gallows' finisher: picked up, folded once, folded twice, folded three times, and squeezed for luck.
import { smooth } from '../../core/maths.js';
import { AT, mixPose, pose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD } from './guard.js';

const HELD = pose({ hip: [0, -0.2, 0], chest: [0, 0, 0], head: [-0.1, 0], handL: [0.75, 0.55, 1.45],
  handR: [-0.75, 0.55, 2.2], elbowL: 0.6, elbowR: 0.9 }, GUARD);
const APART = pose({ hip: [0, 0, -0.1], chest: [-0.2, 0, 0], handL: [1.55, 0.9, 0.7], handR: [-2.2, 1.0, 1.4] }, HELD);
const FOLD = pose({ hip: [0, -0.35, 0.2], chest: [0.3, 0, 0], handL: [0.4, 0.45, 1.5], handR: [-0.42, 0.45, 2.3] },
  HELD);
const TOP = pose({ hip: [0, 0.05, 0], chest: [-0.2, 0, 0], handL: [0.4, 1.9, 0.9], handR: [-0.4, 0, 2.0] }, HELD);
const PRESS = pose({ hip: [0, -0.5, 0.2], chest: [0.45, 0, 0], handL: [0.2, 0.75, 1.4], handR: [-0.2, 0.05, 2.0] },
  HELD);
const SQUEEZE = pose({ hip: [0, -0.4, 0.1], chest: [0.35, 0, 0], head: [-0.3, 0], handL: [0.22, 0.3, 1.4],
  handR: [-0.22, 0.3, 2.0] }, HELD);

const BEATS = [
  [GUARD, ATTACKS.straight.wind, HELD], [HELD, APART, FOLD], [FOLD, TOP, PRESS], [PRESS, APART, FOLD],
  [FOLD, HELD, SQUEEZE],
];

export function finish(out, s, f, beat, k) {
  const [from, wind, hit] = BEATS[beat];
  if (k < 0.55) mixPose(out, from, wind, smooth(k / 0.55));
  else mixPose(out, wind, hit, ((k - 0.55) / 0.45) ** 1.6);
  if (beat === 4) out[AT.chest + 2] += Math.sin(s.now * 60) * 0.05 * k; // it takes some squeezing
  return 100;
}
