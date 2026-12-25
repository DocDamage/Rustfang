// Pallbearer's finisher: hooked round the neck, laid in the box, lid shut, and a nail at each end.
import { smooth } from '../../core/maths.js';
import { AT, mixPose, pose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD } from './guard.js';

const LAY = pose({
  hip: [0, -0.6, 0.3], hipRot: [0.3, 0, 0], chest: [0.6, 0, 0], handL: [0.4, -0.1, 1.7], handR: [-0.6, -0.1, 1.6],
}, GUARD);

// Lid swung across with the flat of the hand.
const FETCH = pose({ hip: [0, -0.2, -0.1], chest: [0.1, 0.9, 0], handL: [1.9, 0.6, -0.2], handR: [-1.0, 0, 0.5] },
  GUARD);
const SHUT = pose({ hip: [0, -0.3, 0.4], chest: [0.4, -0.3, 0], handL: [0.2, 0.4, 1.8], handR: [-1.2, 0, 0.3] }, GUARD);

const HAMMER = pose({ hip: [0, 0.05, 0], chest: [-0.2, 0, 0], handR: [-0.5, 1.9, 0], handL: [0.3, 0.6, 1.5] }, GUARD);
const HIGH = pose({ hip: [0, -0.2, 0.4], chest: [0.4, 0.2, 0], handR: [-0.2, 0.9, 1.7], handL: [0.4, 0.5, 1.5] },
  GUARD);
const LOW = pose({ hip: [0, -0.8, 0.4], hipRot: [0.3, 0, 0], chest: [0.7, 0.2, 0], handR: [-0.2, -0.5, 1.7],
  handL: [0.4, 0.1, 1.5] }, GUARD);

const BEATS = [
  [GUARD, ATTACKS.behindYou.wind, ATTACKS.behindYou.hit], [ATTACKS.behindYou.hit, GUARD, LAY], [LAY, FETCH, SHUT],
  [SHUT, HAMMER, HIGH], [HIGH, HAMMER, LOW],
];

export function finish(out, s, f, beat, k) {
  const [from, wind, hit] = BEATS[beat];
  if (k < 0.6) mixPose(out, from, wind, smooth(k / 0.6));
  else mixPose(out, wind, hit, ((k - 0.6) / 0.4) ** 1.8);
  out[AT.head + 2] = 0;
  return 110;
}
