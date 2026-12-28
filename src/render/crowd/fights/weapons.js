// Whatever comes to hand. Each of these makes a move out of something people carry to work: `u` runs from 0 to 1.
import { BODY, L, R, along, hand, pole, step, tool } from '../pose.js';
import { mix, sway, track } from '../moves.js';
import { ARC, LAND, ON, THRUST, ease, lunge } from './stance.js';

const OVER = track(0, 0.35, 0.27, 1.15, 0.31, 1.15, LAND, 0, 0.7, -0.06, 1, 0.35); // up behind, and down
const RISE = track(0, -0.1, 0.27, -0.45, LAND, 0.85, 0.65, 1.15, 1, -0.1); // the other way
const FLY = track(0, 0, 0.24, 0, LAND, 1, 1, 1);
const BURST = track(0, 0, 0.24, 0, 0.34, 1, 0.7, 1, 0.82, 0, 1, 0);
const sideOf = (side) => (side === L ? 1 : -1);

/** A long handle through both hands, with its head `far` metres out at (x, y, z) from in front of the chest. */
function wield(p, name, [x, y, z], [cx, cy, cz], apart = 0.4, turn = 0) {
  const far = Math.hypot(x - cx, y - cy, z - cz);
  const k = 1 + 0.3 / far;
  return pole(p, name, x, y, z, x + (cx - x) * k, y + (cy - y) * k, z + (cz - z) * k, far - apart, far, turn);
}

/** Flat and round from one side, at height `y`. `dir` -1 starts from their left. */
export const swipe = (name, { y = 1.35, far = 1.25, dir = 1, turn = 0, wide = 1.35 } = {}) => (p, u) => {
  const a = ARC(u) * wide * dir;
  const k = ON(u);
  wield(p, name, [Math.sin(a) * far, mix(1.3, y, k), Math.cos(a) * far + 0.1], [0, y < 0.7 ? 1.02 : 1.16, 0.2], 0.42,
    turn);
  ease(p, k);
  Object.assign(p, { twist: a * 0.55, look: 0, lean: mix(p.lean, y < 0.7 ? 0.35 : 0.14, k) });
  lunge(p, k * 0.7);
};

/** Up behind them and straight down on whoever it is for. */
export const slam = (name, { far = 1.1, y = 1.4, turn = 0 } = {}) => (p, u) => {
  const a = OVER(u) * 1.9 + Math.asin(Math.max(-0.9, Math.min(0.9, (y - 1.3) / far)));
  const k = ON(u);
  const up = Math.max(0, Math.sin(a));
  wield(p, name, [0, 1.25 + Math.sin(a) * far + up * 0.2, 0.18 + Math.cos(a) * far], [0, 1.2 + up * 0.42, 0.24], 0.36,
    turn);
  ease(p, k);
  p.lean = mix(p.lean, 0.38 - a * 0.28, k);
  p.twist = 0;
  lunge(p, k);
};

/** From the ground up, into the chin or worse. */
export const scoop = (name, { far = 1.1, turn = 0 } = {}) => (p, u) => {
  const a = RISE(u) - 0.35;
  const k = ON(u);
  wield(p, name, [0, 1.1 + Math.sin(a) * far, 0.2 + Math.cos(a) * far], [0, 1.08, 0.24], 0.42, turn);
  ease(p, k);
  p.lean = mix(p.lean, 0.35 - a * 0.4, k);
  p.drop += 0.16 * Math.max(0, -a);
  lunge(p, k);
};

/** Straight at them, `times` over. */
export const poke = (name, { y = 1.25, far = 1.15, times = 1, turn = 0 } = {}) => (p, u) => {
  const beat = times > 1 ? Math.abs(Math.sin(Math.min(1, u / 0.8) * Math.PI * times)) * 1.2 - 0.2 : THRUST(u);
  const k = ON(u);
  wield(p, name, [0.02, y, far + beat * 0.32], [-0.2, 1.1, 0.02 + beat * 0.3], 0.46, turn);
  ease(p, k);
  p.lean = mix(p.lean, 0.2 + beat * 0.12, k);
  lunge(p, k * Math.max(0, beat));
};

/** Something held at one end in one hand. `up` is how far over the top it goes instead of round. */
export const smack = (name, { y = 1.5, up = 0, side = R, dir = 1, big = 1.15, reach = 0.5 } = {}) => (p, u) => {
  const s = sideOf(side) * dir;
  const k = ON(u);
  const a = -ARC(u) * 1.3 * s * (1 - up);
  const b = up ? OVER(u) * 1.6 * up : 0;
  const out = Math.cos(b);
  const [x, h, z] = [Math.sin(a) * out, Math.sin(b), Math.cos(a) * out];
  const [px, py, pz] = [x * reach + sideOf(side) * 0.04, mix(y - 0.06, y, 1 - up) + h * 0.42, z * reach + 0.08];
  hand(p, side, px, py, pz, 0.6);
  along(p, name, px, py, pz, px + x + 0.0001, py + h + 0.18, pz + z).size = big;
  ease(p, k);
  p.twist = mix(p.twist, a * 0.55, k);
  p.lean = mix(p.lean, 0.18 - b * 0.16, k);
  lunge(p, k * 0.8);
};

/** Point first, `times` over. */
export const stab = (name, { y = 1.3, times = 1, side = R, big = 1.15 } = {}) => (p, u) => {
  const beat = times > 1 ? Math.abs(Math.sin(Math.min(1, u / 0.8) * Math.PI * times)) : THRUST(u);
  const k = ON(u);
  const z = 0.34 + 0.34 * beat;
  hand(p, side, sideOf(side) * mix(0.16, 0.02, Math.max(0, beat)), y, z);
  const at = p.hands[side];
  along(p, name, at.x, at.y, at.z, 0, y + 0.04, z + 1).size = big;
  ease(p, k);
  p.twist = mix(p.twist, -sideOf(side) * 0.4, k * Math.max(0, beat));
  lunge(p, k * Math.max(0, beat));
};

/** Something large in both hands: into them, `from` low, high or the chest. */
export const bash = (name, { y = 1.3, from = 1.15, w = 0.22, rx = 0, big = 1, z = 0.66 } = {}) => (p, u) => {
  const beat = THRUST(u);
  const k = ON(u);
  const h = mix(from, y, Math.max(0, beat)) + (from > 1.5 ? Math.max(0, -beat) * 0.6 : 0);
  const far = 0.34 + (z - 0.34) * beat;
  for (const side of [L, R]) hand(p, side, sideOf(side) * w, h, far, 0.2);
  tool(p, name, BODY, rx * Math.max(0, beat), 0, 0, 0, h, far + 0.05).size = big;
  ease(p, k);
  p.twist = 0;
  p.lean = mix(p.lean, 0.12 + 0.25 * beat, k);
  lunge(p, k * Math.max(0, beat) * 1.2);
};

/** Thrown, `count` at a time, and off whatever it hits. `arc` is how high it goes on the way. */
export const lob = (name, { y = 1.45, far = 1.35, arc = 0.15, count = 1, spin = 3, big = 1.1,
  low = false } = {}) => (p, u) => {
  const beat = THRUST(u);
  const k = ON(u);
  hand(p, R, -0.16, mix(low ? 0.8 : 1.62, y, Math.max(0, beat)) - Math.max(0, -beat) * (low ? 0.6 : -0.4),
    0.2 + 0.44 * beat, 0.2);
  ease(p, k);
  p.twist = mix(p.twist, -0.5 * beat, k);
  p.lean = mix(p.lean, 0.1 + 0.3 * beat, k);
  lunge(p, k * Math.max(0, beat));
  const { x, y: hy, z } = p.hands[R];
  for (let i = 0; i < count; i++) {
    const late = count > 1 ? (i / count) * 0.2 : 0;
    const f = FLY(Math.max(0, u - late));
    const off = Math.max(0, u - late - LAND) / (1 - LAND);
    const fan = count > 1 ? (i - (count - 1) / 2) * 0.16 : 0;
    const drop = off * (0.6 - off * 3.2);
    if (off > 0.75) continue;
    tool(p, name, BODY, (f + off) * spin * 2, (f + off) * spin, 0, mix(x, fan, f) + off * fan,
      Math.max(0.05, mix(hy, y, f) + Math.sin(f * Math.PI) * arc + drop), mix(z, far,
        f) - off * 0.5).size = big * Math.min(1, k * 2);
  }
};

/** A steady stream of something out of something. */
export const spray = (name, stream, { y = 1.3, both = true, big = 1 } = {}) => (p, u, t) => {
  const k = ON(u);
  const on = BURST(u);
  const shake = Math.sin(t * 45) * 0.012 * on;
  const [x, h, z] = [-0.06, 1.05 + shake, 0.3];
  const [tx, ty, tz] = [0.02 + shake * 2, y, 1.6];
  if (both) pole(p, name, x, h, z, tx, ty, tz, 0.4, 0.08).size = big;
  else {
    hand(p, R, -0.06, h + 0.14, 0.5);
    along(p, name, -0.06, h + 0.14, 0.5, tx, ty + 0.1, tz).size = big;
  }
  ease(p, k);
  if (on > 0.02) along(p, stream, -0.03, h + 0.12, 0.72, tx, ty, tz, t * 9).size = 0.2 + on * (both ? 0.55 : 0.35);
  p.lean = mix(p.lean, 0.24, k);
  p.ahead -= 0.12 * on;
  lunge(p, k);
};

/** Behind something on wheels, at a run. */
export const ram = (name, { y = 1, w = 0.18, far = 0.9, rx = 0, up = 0, big = 1 } = {}) => (p, u) => {
  const beat = Math.max(0, THRUST(u));
  const k = ON(u);
  for (const side of [L, R]) hand(p, side, sideOf(side) * w, y, 0.4);
  tool(p, name, BODY, rx - up * beat, 0, 0, 0, up * beat * 0.25, far).size = big;
  ease(p, k);
  p.lean = mix(p.lean, 0.35, beat);
  p.twist = 0;
  lunge(p, beat * 1.5);
};

/** Loud, and in rings. */
export const blare = (name, wave, { y = 1.5, big = 1, both = false, rx = 1.5, h = 1.5 } = {}) => (p, u, t) => {
  const k = ON(u);
  hand(p, R, -0.08, h, 0.3, 0.6);
  if (both) hand(p, L, 0.07, h + 0.16, 0.3, 0.5);
  if (name) tool(p, name, both ? BODY : R, rx, 0, 0, both ? 0 : 0, both ? h + 0.05 : 0, both ? 0.34 : 0).size = big;
  ease(p, k);
  p.lean = mix(p.lean, 0.16 - 0.4 * Math.max(0, -THRUST(u)), k);
  p.nod = 0;
  for (let i = 0; i < 3; i++) {
    const f = (u - 0.26 - i * 0.12) / 0.3;
    if (f <= 0 || f >= 1) continue;
    tool(p, wave, BODY, 0, 0, sway(t, 0.5) * 0.3, wave === 'note' ? (i - 1) * 0.2 : 0, y + (wave === 'note' ?
      f * 0.3 : 0),
      0.65 + f * 0.95).size = (0.35 + f * 0.8) * (wave === 'note' ? 0.9 : 1);
  }
};

/** Round and round overhead on a line, then out to catch them by the neck. */
export const lasso = (name, line, { y = 1.45, far = 1.3 } = {}) => (p, u) => {
  const k = ON(u);
  const f = FLY(u);
  const back = Math.max(0, (u - LAND) / (1 - LAND));
  const a = u * 34;
  const [hx, hy, hz] = [-0.26, mix(1.78, 1.3, f), mix(0.1, 0.5 - back * 0.3, f)];
  hand(p, R, hx, hy, hz);
  if (back > 0) hand(p, L, 0.02, hy + 0.04, hz + 0.24);
  ease(p, k);
  const [x, h, z] = [mix(hx + Math.cos(a) * 0.55, 0, f), mix(1.95, y, f), mix(hz + Math.sin(a) * 0.55,
    far - back * 0.4, f)];
  along(p, line, hx, hy, hz, x, h, z);
  tool(p, name, BODY, 0, -a * (1 - f), 0, x, h, z);
  p.lean = mix(p.lean, 0.1 - 0.35 * Math.min(1, back * 2), k);
  p.ahead -= 0.1 * back;
};

/** Hits the ground hard enough for them to feel it. */
export const stomp = (name, { h = 1, big = 1, w = 0.24, rx = 0 } = {}) => (p, u, t) => {
  const up = Math.max(0, -THRUST(u)) * 3.3;
  const down = Math.max(0, THRUST(u));
  const k = ON(u);
  for (const side of [L, R]) hand(p, side, sideOf(side) * w, h + up * 0.4, 0.44);
  tool(p, name, BODY, rx, 0, 0, 0, up * 0.4 + Math.sin(t * 80) * 0.012 * down, 0.44).size = big;
  ease(p, k);
  p.drop += 0.1 * down;
  p.twist = 0;
  for (let i = 0; i < 3 && down > 0.1; i++) tool(p, 'puff', BODY, 0, 0, 0, (i - 1) * 0.35, 0.08,
    0.6 + down * 0.6).size = down * 0.9;
};

/** Adds something to a move: `what` shows up where it lands, for a moment. */
export const burst = (pose, what, { y = 1.45, far = 1.25, big = 1 } = {}) => (p, u, t) => {
  pose(p, u, t);
  const v = (u - LAND) / 0.4;
  if (v <= 0 || v >= 1) return;
  tool(p, what, BODY, v, v * 2, 0, 0, y - v * v * 0.9, far).size = big * (0.5 + v) * Math.min(1, (1 - v) * 4);
};

/** A kick at something on the ground, which goes the rest of the way itself. */
export const punt = (name, { y = 1, far = 1.3, big = 1, spin = 4, rest = 0 } = {}) => (p, u) => {
  const k = Math.max(0, track(0, 0, 0.14, -0.3, 0.3, 1, 0.42, 1, 0.75, 0, 1, 0)(u));
  step(p, R, 0.1 * k, 0.42 * k, mix(-0.17, 0.72, k));
  step(p, L, 0, 0, 0.02);
  p.lean = mix(p.lean, -0.2, k);
  const f = track(0, 0, 0.26, 0, LAND, 1, 1, 1)(u);
  const off = Math.max(0, (u - LAND) / (1 - LAND));
  if (off < 0.85) {
    tool(p, name, BODY, (f + off) * spin * rest, f * spin * (1 - rest), 0, 0, mix(0.02, y,
      f) + off * (0.5 - off * 2.4) * (off > 0 ? 1 : 0),
      mix(0.62, far, f) - off * 0.4).size = big * ON(u);
  }
};

