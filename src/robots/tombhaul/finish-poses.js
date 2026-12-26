// Buried Alive: down they go, a boot to hold them there, two stamps to get the depth right, and then all of him.
import { smooth } from '../../core/maths.js';
import { AT, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './guard.js';

const own = (fields) => reaching(fields, GUARD);
const PINNED = own({ hip: [0, -0.3, 0.1], hipRot: [0.35, 0, 0], chest: [0.3, 0, 0], head: [0.3, 0],
  left: [1.6, 1.5, 0.9], right: [-0.9, 1.6, 1.5], footL: [0.9, 0, -0.4, 0], footR: [-0.4, 0.55, 1.5, 0], plant: 0 });
// Arms wide: does anybody wish to say a few words? Nobody? Good.
const SPEECH = own({ hip: [0, 0, -0.1], hipRot: [-0.1, 0, 0], chest: [-0.2, 0, 0], head: [-0.5, 0],
  left: [2.5, 2.9, 0.5], right: [-2.5, 2.9, 0.5], footL: [0.9, 0, -0.4, 0], footR: [-0.4, 0.55, 1.5, 0], plant: 0 });
const HIGH = own({ hip: [0, 0.9, 0.7], hipRot: [0.2, 0, 0], chest: [0.3, 0, 0], head: [0.4, 0],
  left: [1.9, 4.6, 0.4], right: [-1.9, 4.6, 0.4], footL: [0.6, 1.5, 0.9, 0], footR: [-0.6, 1.5, 0.9, 0], plant: 0 });
const DONE = own({ hip: [0, -0.8, 1.0], hipRot: [0.4, 0, 0], chest: [0.5, 0, 0], head: [0.2, 0],
  left: [1.1, 0.5, 2.2], right: [-1.1, 0.5, 2.2], footL: [1.0, 0, 0.7, 0], footR: [-1.0, 0, 0.7, 0], plant: 0 });

const BEATS = [[GUARD, ATTACKS.coffin_crusher.wind, ATTACKS.coffin_crusher.hit],
  [ATTACKS.coffin_crusher.follow, ATTACKS.earthquake_stomp.wind, PINNED],
  [PINNED, SPEECH, PINNED], [PINNED, ATTACKS.earthquake_stomp.wind, PINNED], [PINNED, HIGH, DONE]];

export function finish(out, s, f, beat, k) {
  const [from, wind, hit] = BEATS[beat];
  if (k < 0.55) mixPose(out, from, wind, smooth(k / 0.55));
  else mixPose(out, wind, hit, ((k - 0.55) / 0.45) ** 2);
  if (beat === 2) out[AT.head] -= Math.max(0, Math.sin(s.now * 22)) * 0.14; // laughs
  return 100;
}
