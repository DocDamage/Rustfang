// Court Martial: struck to attention, charges read, knocked down, pinned under the gun, and discharged.
import { smooth } from '../../core/maths.js';
import { AT, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './guard.js';

const own = (fields) => reaching(fields, GUARD);
// Upright, chin in, one arm behind his back. He knows the charges by heart; he wrote them on the way over.
const READING = own({ hip: [0, 0.02, -0.1], hipRot: [-0.04, 0, 0], chest: [-0.06, 0, 0], head: [0.25, 0],
  left: [0.55, 2.7, 1.3], right: [-1.25, 1.45, 0.2], footL: [0.46, 0, 0, 0], footR: [-0.46, 0, 0, 0], plant: 0 });
const PIN = { footL: [0.85, 0, 0.6, 0], footR: [-0.85, 0, -0.6, 0.2], plant: 0 };
const OVER = own({ hip: [0, -0.2, -0.1], hipRot: [0.1, -0.2, 0], chest: [0.1, -0.3, 0], head: [0.2, 0],
  left: [1.4, 1.8, 0.6], right: [-0.9, 3.3, 0.7], ...PIN });
const PINNED = own({ hip: [0, -0.5, 0.35], hipRot: [0.34, 0.1, 0], chest: [0.34, 0.2, 0], head: [0.1, 0],
  left: [1.3, 1.7, 0.5], right: [-0.35, 2.0, 1.6], ...PIN });
const KICK = own({ hip: [0, -0.1, -0.35], hipRot: [-0.1, 0, 0], chest: [-0.15, 0, 0], head: [0, 0],
  left: [1.7, 1.8, 0.5], right: [-0.8, 3.1, 0.9], ...PIN });

const BEATS = [[GUARD, ATTACKS.straight.wind, ATTACKS.straight.hit],
  [ATTACKS.straight.follow, READING, READING],
  [READING, ATTACKS.guardBreak.wind, ATTACKS.guardBreak.hit], [ATTACKS.guardBreak.follow, OVER, PINNED],
  [PINNED, PINNED, KICK]];

export function finish(out, s, f, beat, k) {
  const [from, wind, hit] = BEATS[beat];
  if (k < 0.55) mixPose(out, from, wind, smooth(k / 0.55));
  else if (beat === 4) mixPose(out, wind, hit, k > 0.97 ? 1 : 0); // held perfectly still, right up to the end
  else mixPose(out, wind, hit, ((k - 0.55) / 0.45) ** 2);
  if (beat === 1) out[AT.head] += Math.sin(s.now * 26) * 0.03; // reading them out
  return 100;
}
