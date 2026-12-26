// Zero to Hell: up they go; round them, and round them again, a cut on every lap; and then straight down from the top.
import { EXECUTIONS } from '../../config/finish.js';
import { smooth } from '../../core/maths.js';
import { AT, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './guard.js';

const UPWARD = { footL: [0.2, 0.7, -0.3, 0.6], footR: [-0.2, 0.3, -0.8, 1.0], plant: 0, jetL: 1.4, jetR: 1.4 };
const CUT_L = reaching({ hip: [0, 0.5, 0.3], hipRot: [0.4, -0.5, -0.3], chest: [0.1, -0.5, 0], head: [-0.3, 0.6],
  left: [1.2, 3.6, -0.5], right: [-1.5, 3.9, 0.9], ...UPWARD }, GUARD);
const CUT_R = reaching({ hip: [0, 0.8, 0.4], hipRot: [0.4, 0.6, 0.3], chest: [0.1, 0.6, 0], head: [-0.3, -0.6],
  left: [1.3, 4.0, -0.5], right: [0.5, 4.1, 1.7], ...UPWARD }, GUARD);
// Above it all, with a moment to enjoy it.
const TOP = reaching({ hip: [0, 0.2, 0], hipRot: [-0.15, 0, 0], chest: [-0.25, 0, 0], head: [0.5, 0],
  left: [0.4, 5.0, 0.4], right: [-0.4, 5.1, 0.2], footL: [0.2, 1.2, 0.4, 0.2], footR: [-0.2, 0.6, -0.5, 1.0], plant: 0,
  jetL: 1.8, jetR: 1.8 }, GUARD);
const DOWN = reaching({ hip: [0, -1.1, 0.5], hipRot: [0.7, 0, 0], chest: [0.4, 0, 0], head: [-0.4, 0],
  left: [0.4, 1.5, 1.6], right: [-0.4, 1.8, 1.7], footL: [0.3, 0, 0.9, 0], footR: [-0.3, 0.1, -0.9, 0.8], plant: 0,
  jetL: 1.6, jetR: 1.6 }, GUARD);

const BEATS = [[GUARD, ATTACKS.uppercut.wind, ATTACKS.uppercut.hit], [ATTACKS.uppercut.follow, CUT_R, CUT_L],
  [CUT_L, CUT_L, CUT_R], [CUT_R, CUT_R, TOP], [TOP, TOP, DOWN]];
/** Moves him round a circle with them in the middle of it, `apart` metres ahead of where he began. */
function circle(out, turns, apart) {
  const a = turns * Math.PI * 2;
  const [x, z] = [-Math.sin(a) * apart, (Math.cos(a) - 1) * apart];
  for (const at of [AT.hip, AT.footL, AT.footR]) {
    out[at] += x;
    out[at + 2] += z;
  }
  out[AT.spin + 1] = a;
}

export function finish(out, s, f, beat, k) {
  const [from, wind, hit] = BEATS[beat];
  if (k < 0.45) mixPose(out, from, wind, smooth(k / 0.45));
  else mixPose(out, wind, hit, smooth((k - 0.45) / 0.55));
  if (beat === 1 || beat === 2) circle(out, k, EXECUTIONS.machwraith.place[beat][0]);
  const { rise } = EXECUTIONS.machwraith;
  const y = rise[Math.max(0, beat - 1)];
  const lift = y + (rise[beat] - y) * smooth(k);
  for (const at of [AT.hip, AT.footL, AT.footR]) out[at + 1] += lift;
  return beat ? 220 : 100;
}
