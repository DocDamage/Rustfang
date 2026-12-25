// Guttermaw's finisher: a breath in, a bite, another bite, the head goes back, and down.
import { smooth } from '../../core/maths.js';
import { AT, mixPose, pose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD } from './guard.js';

const BREATH = ATTACKS.haymaker.wind;
const HOLD = pose({ hip: [0, -0.3, 0.2], chest: [0.35, 0, 0], head: [-0.3, 0], handL: [0.6, 0.2, 1.7],
  handR: [-0.6, 0.2, 1.7], elbowL: 0.7, elbowR: 0.7 }, GUARD);
const REAR = pose({ hip: [0, -0.1, -0.3], hipRot: [0.05, 0, 0], chest: [-0.05, 0, 0], head: [-0.7, 0],
  handL: [0.6, 0.7, 1.5], handR: [-0.6, 0.7, 1.5] }, HOLD);
const BITE = pose({ hip: [0, -0.4, 0.5], hipRot: [0.45, 0, 0], chest: [0.4, 0.2, 0], head: [-0.1, 0.3],
  handL: [0.5, 0, 1.6], handR: [-0.5, 0, 1.6] }, HOLD);
const TILT = pose({ hip: [0, -0.05, -0.3], hipRot: [-0.25, 0, 0], chest: [-0.4, 0, 0], head: [-0.9, 0],
  handL: [0.4, 1.4, 1.0], handR: [-0.4, 1.4, 1.0] }, HOLD);
const DOWN = pose({ hip: [0, -0.55, 0], hipRot: [0.35, 0, 0], chest: [0.5, 0, 0], head: [0.2, 0],
  handL: [0.5, -0.5, 1.0], handR: [-0.5, -0.5, 1.0] }, HOLD); // both hands on the stomach

const BEATS = [[GUARD, BREATH, HOLD], [HOLD, REAR, BITE], [BITE, REAR, BITE], [BITE, REAR, TILT], [TILT, TILT, DOWN]];

export function finish(out, s, f, beat, k) {
  const [from, wind, hit] = BEATS[beat];
  if (k < 0.5) mixPose(out, from, wind, smooth(k / 0.5));
  else mixPose(out, wind, hit, ((k - 0.5) / 0.5) ** 1.6);
  if (beat === 1 || beat === 2) out[AT.head + 1] += Math.sin(s.now * 34) * 0.4 * (k < 0.5 ? 1 - k * 2
    : 0); // worries it
  if (beat === 4) out[AT.hip + 1] -= Math.max(0, Math.sin(k * Math.PI * 3)) * 0.14;
  return 100;
}
