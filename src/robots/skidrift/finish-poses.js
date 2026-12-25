// Wrong Way: he goes round them so fast that they do not know which way to fall, takes out the part that would have
// told
// them, and gives what is left a push.
import { clamp01, smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose } from '../pose.js';
import { ATTACKS } from './attack-poses.js';
import { GUARD, reaching } from './guard.js';

const TURN = Math.PI * 2;
const OUT = 2.4; // metres from him to them, the same as in config/finish.js

const own = (fields) => reaching(fields, GUARD);
const LOW = { footL: [0.3, 0, 1.0, 0], footR: [-0.3, 0.1, -1.0, 0.6], plant: 0 };
// One hand in, up to the wrist.
const REACH = own({ hip: [0, -0.4, 0.5], hipRot: [0.35, 0.3, 0], chest: [0.1, 0.4, 0], head: [-0.1, -0.5],
  right: [-0.1, 2.6, 2.2], left: [1.0, 2.2, -0.5], ...LOW });
// And there it is, still spinning. He holds it up to the light.
const LOOK = own({ hip: [0, -0.1, -0.15], hipRot: [-0.05, -0.3, 0], chest: [-0.15, -0.2, 0], head: [-0.4, 0.2],
  right: [-0.55, 4.3, 0.7], left: [1.0, 2.2, 0.3], footL: [0.3, 0, 0.3, 0], footR: [-0.3, 0, -0.3, 0.2], plant: 0 });
const COILED = own({ hip: [0, -0.35, -0.4], hipRot: [0.15, 0.9, 0], chest: [0.2, 0.4, 0], head: [0, -1.1],
  left: [0.8, 2.5, 0.8], right: [-0.9, 2.5, 0.6], footL: [0.15, 0, 0, 0], footR: [-0.2, 1.3, 0.3, 0.4], plant: 0 });
const KICKED = own({ hip: [0, 0.0, 0.2], hipRot: [-0.75, -0.4, 0], chest: [0.1, 0, 0], head: [0.6, 0.3],
  left: [1.3, 2.9, -0.4], right: [-1.0, 2.4, -0.8], footL: [0.15, 0, 0, 0], footR: [-0.05, 2.6, 2.1, -0.8],
  plant: 0 });

/** Draws him `turn` radians further round the one he is finishing, and facing them. */
function orbit(out, turn) {
  const [x, z] = [-Math.sin(turn) * OUT, (Math.cos(turn) - 1) * OUT];
  out[AT.spin + 1] = turn;
  for (const at of [AT.hip, AT.footL, AT.footR]) {
    out[at] += x;
    out[at + 2] += z;
  }
}

const BEATS = [[GUARD, ATTACKS.straight.wind, ATTACKS.straight.hit], [ATTACKS.straight.follow, ATTACKS.cross.wind,
  ATTACKS.cross.hit], [ATTACKS.cross.follow, ATTACKS.jab.wind, ATTACKS.jab.hit], [GUARD, REACH, REACH],
[LOOK, COILED, KICKED]];

export function finish(out, s, f, beat, k) {
  s.free = true;
  const [from, wind, hit] = BEATS[beat];
  if (beat === 4 && k < 0.45) copyPose(out, LOOK);
  else if (beat === 4) {
    const u = (k - 0.45) / 0.55;
    if (u < 0.5) mixPose(out, LOOK, COILED, smooth(u * 2));
    else mixPose(out, COILED, KICKED, (u * 2 - 1) ** 2);
  } else if (k < 0.5) mixPose(out, from, wind, smooth(k * 2));
  else mixPose(out, wind, hit, (k * 2 - 1) ** 2);
  const round = beat > 2 ? 1 : (beat + smooth(clamp01(k * 1.15))) / 3;
  orbit(out, round * TURN * 2);
  return beat < 3 ? 400 : 110;
}
