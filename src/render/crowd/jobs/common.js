// Gestures that turn up in one trade after another.
import { BODY, L, R, hand, step, tool } from '../pose.js';
import { mix, round, track } from '../moves.js';

export const TAU = Math.PI * 2;
/** Something they do early in every round, and something they do late. */
export const FIRST = track(0, 0, 0.08, 1, 0.42, 1, 0.52, 0, 1, 0);
export const LATER = track(0, 0, 0.5, 0, 0.6, 1, 0.92, 1, 1, 0);
/** Quick: a knock, a tap, a flick. */
export const TAP = track(0, 0, 0.45, 0, 0.6, 1, 0.75, 0, 1, 0);

const sideOf = (side) => (side === L ? 1 : -1);

/** Both hands level, `w` either side of the middle. */
export function both(p, w, y, z, out = 0) {
  hand(p, L, w, y, z, out);
  hand(p, R, -w, y, z, out);
}

/** A hand from one place to another. */
export function between(p, side, k, [x, y, z], [tx, ty, tz], out = 0) {
  hand(p, side, mix(x, tx, k), mix(y, ty, k), mix(z, tz, k), out);
}

export function folded(p) {
  hand(p, L, -0.12, 1.2, 0.25, 0.5);
  hand(p, R, 0.12, 1.27, 0.28, 0.5);
}

export const akimbo = (p, side) => hand(p, side, sideOf(side) * 0.23, 1.0, 0.09, 1);

export function behind(p) {
  both(p, 0.05, 0.98, -0.17, 0.5);
}

/** Looks at the watch on their left wrist. */
export function watch(p, k) {
  between(p, L, k, [0.29, 0.86, 0.06], [0.03, 1.32, 0.3], 0.8 * k);
  p.nod = mix(p.nod, 0.42, k);
  p.look = mix(p.look, 0.1, k);
}

export const salute = (p, k) => between(p, R, k, [-0.27, 0.84, 0.05], [-0.13, 1.67, 0.16], 0.9 * k);

/** Heels together, eyes front. */
export function attention(p) {
  step(p, L, -0.03, 0, 0);
  step(p, R, 0.03, 0, 0);
  hand(p, L, 0.27, 0.84, 0.03);
  hand(p, R, -0.27, 0.84, 0.03);
}

/** Arms straight, and up with every step. */
export function march(p, beat) {
  const s = Math.sin(beat);
  hand(p, L, 0.27, 0.94 + Math.max(0, -s) * 0.28, 0.06 - s * 0.36);
  hand(p, R, -0.27, 0.94 + Math.max(0, s) * 0.28, 0.06 + s * 0.36);
  p.look = 0;
}

/** In front of the mouth in hand `side`, and back down as `k` goes to 0. */
export const sip = (p, side, k, y = 1.12, z = 0.34) => between(p, side, k, [sideOf(side) * 0.16, y, z],
  [sideOf(side) * 0.03, 1.5, 0.21], 0.4 * k);

/**
 * Goes through a list of attitudes, `every` seconds apart, and holds each of them for most of that: left hand, right
 * hand, twist, sway, look and tilt.
 */
export function strike(p, t, every, list) {
  const n = Math.floor(t / every);
  const [from, to] = [list[(n + list.length - 1) % list.length], list[n % list.length]];
  const u = Math.min(1, round(t, every) / 0.3);
  const k = u * u * (3 - 2 * u);
  const at = (i) => mix(from[i], to[i], k);
  hand(p, L, at(0), at(1), at(2), 0.4);
  hand(p, R, at(3), at(4), at(5), 0.4);
  Object.assign(p, { twist: at(6), sway: at(7), look: at(8), tilt: at(9) });
}

/**
 * On a saddle, `beat` radians round with the pedals. `crank` is how high they are, and the rest is where the hands go.
 */
export function ride(p, name, beat, { crank, bars, far, drop = 0, lean = 0.3 }) {
  Object.assign(p, { rise: 0, drop, lean, twist: Math.sin(beat) * 0.05, sway: Math.sin(beat) * 0.03, shift: -0.1,
    nod: -lean * 0.6 });
  for (const side of [L, R]) {
    const a = beat + (side === L ? 0 : Math.PI);
    step(p, side, -sideOf(side) * 0.04, crank + Math.sin(a) * 0.13, 0.02 + Math.cos(a) * 0.13);
  }
  both(p, 0.25, bars, far, 0.4);
  tool(p, name, BODY, 0, 0, 0, 0, 0, 0.1);
}

/** A case on wheels, a step behind them. */
export function trolley(p) {
  hand(p, R, -0.27, 0.86, -0.16);
  tool(p, 'rollcase', R, 0.5);
}
