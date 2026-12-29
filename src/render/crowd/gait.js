// Getting from here to there: one foot after the other, with whichever is on the ground carrying the weight.
import { clamp01, lerp } from '../../core/maths.js';
import { sway } from './moves.js';

const THIGH = 0.37;
const SHIN = 0.45; // with the foot
const TAU = Math.PI * 2;

/** How far their legs swing at `speed`, and how much ground two steps cover. */
function reachOf(speed) {
  const fast = clamp01((speed - 2) / 3);
  const swing = lerp(0.16 + Math.min(speed, 2) * 0.17, 0.64, fast);
  return { fast, swing, stride: 4 * (THIGH + SHIN) * Math.sin(swing) * lerp(1, 1.5, fast) };
}

/** How much further round the cycle `metres` at `speed` take them. */
export const phaseOf = (metres, speed) => (metres / reachOf(Math.max(0.5, speed)).stride) * TAU;

/** Hips low enough for the lower foot to stand on the ground. */
function settle(p) {
  const left = THIGH * Math.cos(p.legL) + SHIN * Math.cos(p.legL - p.kneeL);
  const right = THIGH * Math.cos(p.legR) + SHIN * Math.cos(p.legR - p.kneeR);
  p.drop = Math.max(0, THIGH + SHIN - Math.max(left, right));
}

function legs(p, beat, swing, fast) {
  const [s, c] = [Math.sin(beat), Math.cos(beat)];
  const lift = lerp(0.95, 1.7, fast);
  const bend = (fore, on) => 0.06 + fast * 0.14 + Math.max(0, on) ** 1.3 * lift * swing * 1.25 + Math.max(0,
    -fore) * 0.12;
  Object.assign(p, { legL: s * swing + fast * 0.12, legR: -s * swing + fast * 0.12, kneeL: bend(s, c), kneeR: bend(-s,
    -c) });
  settle(p);
  return s;
}

/** `beat` is how far round they are, in radians, and `jog` whether they do this for pleasure. */
export function walk(p, beat, speed, jog = false) {
  p.beat = beat;
  p.moving = clamp01(speed / .6);
  const { fast, swing } = reachOf(Math.max(0.5, speed));
  const s = legs(p, beat, swing, fast);
  const air = Math.abs(Math.cos(beat)) ** 2 * 0.07 * fast;
  const pump = jog ? Math.max(0.5, fast) : fast;
  Object.assign(p, { rise: air, lean: 0.02 + fast * 0.16, twist: s * lerp(0.1, 0.2, fast), nod: -fast * 0.12,
    sway: Math.cos(beat) * 0.02, armL: -s * swing * 0.8, armR: s * swing * 0.8, elbowL: lerp(0.22, 1.5,
      pump) - s * 0.12,
    elbowR: lerp(0.22, 1.5, pump) + s * 0.12, out: 0.02 + pump * 0.12 });
}

/** The same, with their arms in the air. */
export function panic(p, beat, speed, t) {
  walk(p, beat, speed);
  Object.assign(p, { armL: 2.55 + Math.sin(t * 15) * 0.35, armR: 2.55 - Math.sin(t * 15) * 0.35, out: 0.35,
    elbowL: 0.5 + sway(t, 0.45) * 0.3, elbowR: 0.5 - sway(t, 0.45) * 0.3, look: sway(t, 1.3) * 0.5 });
}

/** Head down, and one fist up for whoever it is meant for. */
export function charge(p, beat, speed, t) {
  walk(p, beat, speed, true);
  const shake = sway(t, 0.33);
  Object.assign(p, { armR: 2.5 + shake * 0.22, elbowR: 0.75 - shake * 0.3, out: 0.16, lean: p.lean + 0.08, nod: 0.02 });
}

/** Arms and legs all over the place. */
export function flail(p, t, amount = 1) {
  const beat = t * 17;
  const wave = (k, by) => Math.sin(beat * k + by) * amount;
  Object.assign(p, { armL: 2.2 + wave(1, 0) * 0.9, armR: 2.2 + wave(1.1, 1.57) * 0.9, legL: wave(0.9, 0) * 0.9,
    legR: wave(1, 1.57) * 0.9, out: 0.6, apart: 0.25, nod: -0.3, elbowL: 0.6 + wave(1.3, 1) * 0.5,
    elbowR: 0.6 + wave(1.2, 2) * 0.5, kneeL: 0.7 + wave(1.1, 3) * 0.6, kneeR: 0.7 + wave(0.95, 4) * 0.6,
    twist: wave(0.5, 0) * 0.3 });
}
