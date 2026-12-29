// Everybody who has the drums, on their own set or on the one the house has set up.
import { BODY, L, R, hand, tool } from '../pose.js';
import { brace, mix } from '../moves.js';
import { beats, during, hit, salutes, swings } from './common.js';

// Where the sticks come down.
export const OWN = { snare: [0.42, 0.9, 0.5], tom: [0.18, 0.98, 0.72], low: [-0.18, 0.98, 0.72],
  floor: [-0.48, 0.88, 0.54], hat: [0.7, 0.98, 0.4], crash: [-0.6, 1.36, 0.7] };
export const HOUSE = { snare: [0.42, 1.36, 0.62], tom: [0.46, 1.58, 0.72], low: [-0.46, 1.58, 0.72],
  floor: [-0.5, 1.36, 0.62], hat: [0.8, 1.5, 0.6], crash: [-0.86, 1.58, 0.6] };

function heldBeat(p, stick, side, stroke, target) {
  beats(p, stick, side, stroke, target);
  // The IK solver can shorten the reach. Aim from the palm it actually places.
  Object.assign(p.tools[p.count - 1], { by: side, x: 0, y: 0, z: 0 });
}

function openBeat(p, q, kit, stick, b, fill, quick, slow, down) {
  const toward = (from, to, k) => from.map((axis, i) => mix(axis, to[i], k));
  const left = toward(toward(kit.hat, kit.snare, slow), kit.tom, fill);
  const right = toward(toward(kit.floor, kit.crash, b < 1 ? down : 0), kit.low, fill);
  heldBeat(p, stick, L, mix(Math.max(quick, slow), hit(q, 0.5), fill), left);
  heldBeat(p, stick, R, mix(b < 1 ? down : slow, hit(q, 0.5, 0.25), fill), right);
}

/**
 * Four to the bar on the right, two and four on the left, and all the way round the drums before every eighth.
 * `busy` is how many of the right hand's strokes there are in a beat.
 */
export function drums(p, q, kit, stick = 'axle-stick', busy = 2, openHanded = false) {
  const b = q.beat % 8;
  const fill = during(q, 5.8, 8, 8);
  const [quick, slow] = [hit(q, 1 / busy), hit(q, 2, 1)];
  const down = hit(q);
  if (openHanded) {
    openBeat(p, q, kit, stick, b, fill, quick, slow, down);
  } else if (fill > 0.4) {
    const round = [kit.snare, kit.tom, kit.low, kit.floor][Math.min(3, Math.floor((b - 6) * 2))] ?? kit.snare;
    beats(p, stick, L, hit(q, 0.5), round);
    beats(p, stick, R, hit(q, 0.5, 0.25), round);
  } else {
    beats(p, stick, L, slow, kit.snare);
    beats(p, stick, R, b < 1 ? down : quick, b < 1 ? kit.crash : kit.hat);
  }
  Object.assign(p, { nod: 0.12 + down * 0.3, twist: mix(0.14, -0.2, fill) + swings(q, 4) * 0.06, sway: swings(q, 2)
    * 0.05, lean: 0.14 + slow * 0.06 });
}

/** A whole number behind the drums called `name`. Returns the drums they are playing. */
export function seated(p, q, house, name, stick, busy = 2, openHanded = false) {
  brace(p, 0.1, 0.14, 0.02);
  if (!house) tool(p, name, BODY, 0, 0, 0, 0, 0, 0.62);
  const kit = house ? HOUSE : OWN;
  drums(p, q, kit, stick, busy, openHanded);
  salutes(p, q, R);
  return kit;
}

/** Takes back the stick in hand `side` that `beats` gave them last, and holds it up there turning instead. */
export function twirls(p, stick, side, a, [x, y, z]) {
  const s = side === L ? 1 : -1;
  for (let i = p.count - 1; i >= 0; i--) {
    const it = p.tools[i];
    if (it.name !== stick || Math.sign(it.x) !== s) continue;
    p.tools.splice(i, 1);
    p.count -= 1;
    break;
  }
  hand(p, side, s * x, y - p.drop, z, 0.4);
  tool(p, stick, side, 0, 0, a);
}
