// Flight Terminated: run through, taken up, wrapped in both wings like a present, an announcement, and the ground.
import { clamp01, smooth } from '../../core/maths.js';
import { AT, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './guard.js';

const own = (fields) => reaching({ ...fields }, GUARD);
const AIRBORNE = { footL: [0.2, 3.7, -0.35, 1.0], footR: [-0.2, 3.3, -0.7, 1.2], plant: 0, jetL: 1.4, jetR: 1.4 };
const HOOKED = own({ hip: [0, -0.4, 0.4], hipRot: [0.3, 0, 0], chest: [0.2, 0, 0], head: [-0.1, 0],
  left: [0.5, 2.5, 1.9], right: [-0.5, 2.3, 1.9], footL: [0.35, 0, 0.8, 0], footR: [-0.35, 0, -0.6, 0.4], plant: 0 });
const COILED = own({ hip: [0, -1.0, 0.1], hipRot: [0.4, 0, 0], chest: [0.3, 0, 0], head: [-0.5, 0],
  left: [0.5, 1.9, 1.6], right: [-0.5, 1.9, 1.6], footL: [0.35, 0, 0.5, 0], footR: [-0.35, 0, -0.4, 0], plant: 0,
  jetL: 1, jetR: 1 });
// Three metres and a half over the road, and both wings closed on whoever is in between.
const ALOFT = own({ hip: [0, 3.4, 0.1], hipRot: [0.1, 0, 0], chest: [0.05, 0, 0], head: [0.3, 0],
  left: [0.95, 6.9, 1.6], right: [-0.95, 6.9, 1.6], elbowL: 1.3, elbowR: 1.3, ...AIRBORNE });
const FOLDED = own({ hip: [0, 5.2, 0.1], hipRot: [0.12, 0, 0], chest: [0.3, 0, 0], head: [0.35, 0],
  left: [-0.15, 8.5, 1.5], right: [0.15, 8.2, 1.5], elbowL: 1.6, elbowR: 1.6, footL: [0.2, 5.4, -0.35, 1.0],
  footR: [-0.2, 5.0, -0.7, 1.2], plant: 0, jetL: 1.6, jetR: 1.6 });
// Head down, and now everybody is looking.
const TIPPED = own({ hip: [0, 6.0, 0], hipRot: [0.15, 0, 0], chest: [0.3, 0, 0], head: [0.2, 0],
  left: [-0.1, 9.2, 1.4], right: [0.1, 9.0, 1.4], elbowL: 1.6, elbowR: 1.6, footL: [0.16, 6.2, -0.5, 1.2],
  footR: [-0.16, 5.9, -0.7, 1.3], plant: 0, jetL: 2.2, jetR: 2.2, spin: [2.6, 0, 0] });
const DONE = own({ hip: [0, -1.0, 0.2], hipRot: [0.3, 0, 0], chest: [0.2, 0, 0], head: [-0.2, 0],
  left: [1.8, 3.1, -0.4], right: [-1.7, 3.0, -0.4], footL: [0.4, 0, 0.6, 0], footR: [-0.4, 0.1, -0.8, 0.8], plant: 0,
  spin: [6.2832, 0, 0] });

const BEATS = [[GUARD, ATTACKS.straight.wind, ATTACKS.straight.hit], [ATTACKS.straight.hit, HOOKED, COILED],
  [COILED, COILED, ALOFT], [ALOFT, FOLDED, TIPPED], [TIPPED, TIPPED, DONE]];

export function finish(out, s, f, beat, k) {
  const [from, wind, hit] = BEATS[beat];
  const half = beat === 2 ? 0.2 : 0.55;
  if (k < half) mixPose(out, from, wind, smooth(k / half));
  else mixPose(out, wind, hit, clamp01((k - half) / (1 - half)) ** (beat === 3 ? 1 : 2));
  if (beat === 3 && k < half) out[AT.head + 1] += Math.sin(s.now * 9) * 0.25; // is everybody watching?
  return 110;
}
