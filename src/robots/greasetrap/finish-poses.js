// Grease Trap's finisher: into the oven, turned, turned, salted, and held out for the customer.
import { smooth } from '../../core/maths.js';
import { AT, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './reaching.js';

const own = (fields) => reaching(fields, GUARD);
const GRAB = own({ hip: [0, -0.2, 0.2], hipRot: [0.35, 0, 0], chest: [0.2, 0, 0], left: [0.7, 1.8, 2.9],
  right: [-0.7, 1.8, 2.9] });
const IN = own({ hip: [0, -0.1, -0.1], hipRot: [0.1, 0, 0], chest: [0.2, 0, 0], head: [0.4, 0], left: [0.75, 1.7, 1.7],
  right: [-0.75, 1.7, 1.7], elbowL: 1.2, elbowR: 1.2 });
const TURN_L = own({ hip: [0.1, -0.12, -0.1], hipRot: [0.12, 0.2, 0], chest: [0.2, 0.3, 0.1], head: [0.4, 0.2],
  left: [1.0, 2.5, 1.8], right: [-0.5, 1.2, 1.9], elbowL: 1.2, elbowR: 1.2 });
const TURN_R = own({ hip: [-0.1, -0.12, -0.1], hipRot: [0.12, -0.2, 0], chest: [0.2, -0.3, -0.1], head: [0.4, -0.2],
  left: [0.5, 1.2, 1.9], right: [-1.0, 2.5, 1.8], elbowL: 1.2, elbowR: 1.2 });
// Elbow up, wrist bent, from a great height. He has seen it done.
const SALT = own({ hip: [0, 0, -0.2], hipRot: [0, 0.2, 0], chest: [0, 0.35, 0], head: [0.3, 0.2],
  left: [0.75, 1.7, 1.7],
  right: [-0.6, 4.3, 1.4], elbowL: 1, elbowR: 1.6 });
const LIFT = own({ hip: [0, 0.05, -0.2], hipRot: [-0.1, 0, 0], chest: [-0.15, 0, 0], left: [1.4, 1.2, 1.2],
  right: [-0.9, 4.6, 0.6] });
const SERVE = own({ hip: [0, -0.2, 0.2], hipRot: [0.35, 0.1, 0], chest: [0.25, 0.3, 0], head: [-0.2, -0.1],
  left: [1.9, 1.4, -0.7], right: [-0.4, 1.5, 3.1] });

const BEATS = [[GUARD, ATTACKS.guardBreak.wind, GRAB], [GRAB, IN, IN], [IN, TURN_L, TURN_R], [TURN_R, SALT, SALT],
  [SALT, LIFT, SERVE]];

export function finish(out, s, f, beat, k) {
  const [from, wind, hit] = BEATS[beat];
  if (k < 0.55) mixPose(out, from, wind, smooth(k / 0.55));
  else mixPose(out, wind, hit, ((k - 0.55) / 0.45) ** 1.6);
  if (beat === 3) out[AT.handR] += Math.sin(s.now * 40) * 0.12; // a pinch
  return 100;
}
