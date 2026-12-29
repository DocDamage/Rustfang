import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, mix } from '../moves.js';
import { hit, swings } from './common.js';
import { seated } from './drums.js';

export const RUBY_KIT = {
  snare: [.44, .861, -.12], high: [.18, .951, .10], low: [-.18, .951, .10],
  floor: [-.50, .836, -.08], hat: [.78, .96, -.22], crash: [-.62, 1.33, .12],
  ride: [.66, 1.23, .10],
};
export const RUBY_PEDALS = [[.335, .027, -.139], [-.147, .027, -.133]];
const FORWARD = .54;

function fade(beat, start, end) {
  const t = Math.min(1, Math.max(0, (beat - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function window(beat, start, up, down, end) {
  return fade(beat, start, up) * (1 - fade(beat, down, end));
}

function toward(from, to, t) {
  return from.map((a, i) => mix(a, to[i], t));
}

export function rubyPoint(beat) {
  return window(beat % 16, 1.4, 1.98, 3.08, 3.85);
}

function stroke(p, side, [x, y, z], strike, point = 0) {
  const rise = 1 - strike;
  const inward = (side === L ? 1 : -1) * (.037 + .168 * Math.abs(x));
  const lift = y > 1.15 ? .091 : .157;
  const distance = Math.sqrt(.365 ** 2 - lift ** 2 - inward ** 2);
  z += FORWARD;
  const from = [x - inward, y + .012 + lift + .124 * rise, z - distance + .018 * rise];
  const target = [x, y + .012 + .204 * rise, z - .065 * rise];
  const handAt = toward(from, [-.322, 1.39, .277], point);
  const aimAt = toward(target, [-.503, 1.475, .912], point);
  hand(p, side, ...handAt, mix(.29, .51, point), mix(-.39, -.61, point));
  along(p, 'venom-stick', 0, 0, 0, ...aimAt).by = side;
}

export function rubyStage(p, q, house) {
  if (house) {
    seated(p, q, true, 'venom-kit', 'venom-stick', 2, true);
    return;
  }
  const phase = q.beat % 8;
  const phrase = phase % 4;
  const snare = window(phrase, .71, .96, 1.25, 1.59) + window(phrase, 2.65, 2.97, 3.25, 3.60);
  const high = window(phase, 5.23, 5.67, 6.15, 6.62) + window(phase, 6.86, 7.18, 7.48, 7.91);
  const low = window(phase, 5.93, 6.33, 7.31, 7.78);
  const crash = 1 - fade(phase, .24, .83);
  const ride = window(phase, 4.22, 4.56, 5.08, 5.52);
  const {hat, snare: backbeat, high: rack, low: inside, floor, ride: edge, crash: accent} = RUBY_KIT;
  const left = toward(toward(toward(hat, backbeat, snare), rack, high), edge, ride);
  const right = toward(toward(floor, accent, crash), inside, low);
  const kick = hit(q, .5, .09);
  const closeHat = hit(q, .5, .32);
  const point = rubyPoint(q.beat);
  brace(p, .349, .14, .02);
  p.shift = -.154;
  step(p, L, .203, .024 + .008 * (1 - closeHat), .264);
  step(p, R, -.013, .024 + .007 * (1 - kick), .270);
  p.ankleL = -.194 * (1 - closeHat);
  p.ankleR = -.159 * (1 - kick);
  tool(p, 'venom-kit', BODY, 0, 0, 0, 0, 0, FORWARD);
  stroke(p, L, left, hit(q, .5));
  stroke(p, R, right, hit(q, .5, .25), point);
  Object.assign(p, {
    lean: .148 + .040 * kick - .099 * point, nod: .104 + .113 * kick - .171 * point,
    look: -.23 * point, tilt: swings(q, 4) * .048 + .092 * point,
    twist: swings(q, 4) * .079 - .15 * point, sway: swings(q, 2) * .033,
  });
}
