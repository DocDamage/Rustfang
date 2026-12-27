// Fists, elbows, knees and feet. Each of these makes a move: a function that poses somebody at `u`, from 0 to 1.
import { L, R, copyPose, createPose, hand, mixPose, step } from '../pose.js';
import { mix, track } from '../moves.js';
import { ARC, HOP, LAND, ON, ROUND, THRUST, ease, lunge } from './stance.js';

const TAU = Math.PI * 2;
const sideOf = (side) => (side === L ? 1 : -1);
const BACK = track(0, 0, 0.2, 0, 0.36, 1, 0.6, 1, 0.86, 0, 1, 0);
const TOSS = track(0, 0, 0.34, 1, 0.62, 1, 1, 1);
const OVER = track(0, 0, 0.3, 0, 0.6, 1, 1, 0);
const [FROM, TO] = [0.14, 0.86]; // the part of a move that counts when there is another one coming
const JOIN = 0.42; // how much of the next one it takes to get there
const GO = track(0, 0, 0.3, 0.55, 0.62, 0.55, 1, 1);

/** A straight punch at height `y`, with the shoulder behind it. */
export const punch = (side, y = 1.52, z = 0.74) => (p, u) => {
  const k = THRUST(u);
  const s = sideOf(side);
  const from = p.hands[side];
  hand(p, side, mix(from.x, 0, Math.max(0, k)), mix(from.y, y, Math.max(0, k)), from.z + (z - from.z) * k, 0);
  p.twist = mix(p.twist, -s * 0.5, Math.max(0, k)) + s * 0.25 * Math.max(0, -k);
  p.lean += (y < 1.3 ? 0.35 : 0.12) * Math.max(0, k);
  lunge(p, Math.max(0, k) * (y < 1.3 ? 1.4 : 0.7));
};

/** Round from the side at height `y`. With `elbow` the arm stays folded. */
export const hook = (side, y = 1.5, elbow = false) => (p, u) => {
  const s = sideOf(side);
  const a = -ARC(u) * 1.25 * s;
  const far = elbow ? 0.24 : 0.52;
  hand(p, side, Math.sin(a) * far + s * 0.04, y, Math.cos(a) * far + 0.08, 1.2);
  ease(p, ON(u));
  p.twist = mix(p.twist, a * 0.6, ON(u));
  lunge(p, ON(u) * 0.5);
};

export const uppercut = (side, y = 1.68) => (p, u) => {
  const k = THRUST(u);
  const up = Math.max(0, k);
  const s = sideOf(side);
  hand(p, side, s * mix(0.16, 0.02, up), mix(1.32, y, up) + Math.min(0, k) * 1.5, mix(0.24, 0.5, up), 0);
  p.drop += 0.22 * Math.max(0, -k * 3.3) - 0.04 * up;
  p.twist = mix(p.twist, -s * 0.5, up);
  p.lean -= 0.14 * up;
  p.rise = 0.05 * up;
};

/** Several moves in a row, quickly. The last of them is the one that lands when it should. */
export function flurry(list) {
  const last = list.length - 1;
  const each = LAND / (last + (LAND - FROM) / (TO - FROM));
  const before = createPose();
  return (p, u) => {
    if (u >= TO) return;
    const i = Math.min(last, Math.floor(u / each));
    const k = (u / each - i) / JOIN;
    if (k < 1) copyPose(p, before);
    list[i](p, u > LAND ? u : FROM + (u / each - i) * (TO - FROM));
    if (k >= 1) return;
    // Out of the one before and into this.
    if (i) list[i - 1](before, TO);
    mixPose(p, before, 1 - k * k * (3 - 2 * k));
  };
}

/** Both hands out in front of them. */
export const shove = (y = 1.3) => (p, u) => {
  const k = THRUST(u);
  for (const side of [L, R]) hand(p, side, sideOf(side) * 0.13, mix(1.24, y, Math.max(0, k)), 0.3 + 0.36 * k, 0.3);
  p.twist = 0;
  p.lean += 0.3 * Math.max(0, k);
  lunge(p, Math.max(0, k) * 1.2);
};

/** Straight ahead, at height `y`. Leans back to get there. */
export const kick = (side, y = 1.1, z = 0.9, hop = 0) => (p, u) => {
  const k = Math.max(0, THRUST(u));
  const s = sideOf(side);
  step(p, side, -s * 0.1 * k, y * k ** 0.7, (side === L ? 0.17 : -0.17) * (1 - k) + z * k);
  step(p, 1 - side, 0, 0, side === L ? -0.1 : 0.06);
  p.lean = mix(p.lean, -0.12 - y * 0.3, k);
  p.twist = mix(p.twist, s * 0.2, k);
  p.shift = 0.08 * k;
  p.rise = HOP(u) * hop;
};

/** Round from the side, `turns` times about if they have it in them. */
export const roundhouse = (side, y = 1.4, turns = 0, hop = 0) => (p, u) => {
  const s = sideOf(side);
  const k = ON(u);
  const a = -ARC(u) * 1.2 * s;
  step(p, side, -s * 0.1 + Math.sin(a) * 0.84 * k, y * k, Math.cos(a) * 0.84 * k - (1 - k) * 0.17);
  step(p, 1 - side, 0, 0, 0.04);
  p.sway = -s * 0.42 * k * Math.min(1, y);
  p.twist = mix(p.twist, a * 0.4, k);
  p.lean = mix(p.lean, y > 1 ? -0.22 : 0.1, k);
  p.drop += y < 0.5 ? 0.2 * k : 0;
  p.turn = -s * ROUND(u) * TAU * turns;
  p.rise = HOP(u) * hop;
  for (const h of p.hands) Object.assign(h, { x: h.x * (1 + k * 1.6) });
};

/** Back to them, and out with the heel. */
export const backKick = (y = 1.15, hop = 0) => (p, u) => {
  const k = BACK(u);
  const out = Math.max(0, THRUST(u));
  p.turn = Math.PI * (u < LAND + 0.1 ? k : 2 - k);
  step(p, R, 0.1 * out, y * out, -0.17 - 0.72 * out);
  step(p, L, 0, 0, 0.17 * (1 - k));
  p.lean = mix(p.lean, 0.75, out);
  p.look = 0.7 * k;
  p.rise = HOP(u) * hop;
};

/** Down low on one leg, and round with the other. */
export const sweepKick = (turns = 1) => (p, u) => {
  const k = ON(u);
  p.drop = mix(p.drop, 0.42, k);
  p.lean = mix(p.lean, 0.5, k);
  p.turn = -ROUND(u) * TAU * turns;
  step(p, R, 0.1 * k, 0.05 * k, mix(-0.17, 0.82, k));
  step(p, L, 0.04, 0, mix(0.17, -0.06, k));
  hand(p, L, 0.34, 0.4, 0.2);
  ease(p, k);
};

export const knee = (side = R, hop = 0) => (p, u) => {
  const k = Math.max(0, THRUST(u));
  const s = sideOf(side);
  step(p, side, -s * 0.06 * k, 0.62 * k, mix(side === L ? 0.17 : -0.17, 0.2, k));
  step(p, 1 - side, 0, 0, 0);
  for (const i of [L, R]) hand(p, i, sideOf(i) * 0.12, mix(1.36, 1.2, k), 0.42, 0.2);
  p.lean = mix(p.lean, -0.12, k);
  p.shift = 0.16 * k;
  p.rise = HOP(u) * hop;
};

/** Feet first, flat out in the air. */
export const dropKick = (p, u) => {
  const k = OVER(u);
  p.rise = HOP(u) * 0.75;
  p.pitch = -1.15 * k;
  for (const side of [L, R]) step(p, side, -sideOf(side) * 0.03 * k, 0.1 * k, 0.1 * k);
  p.drop = 0.3 * Math.max(0, 0.5 - Math.abs(u - 0.26) * 4);
  for (const side of [L, R]) hand(p, side, sideOf(side) * 0.45, 1.25, 0.05);
  ease(p, ON(u));
};

export const headbutt = (p, u) => {
  const k = THRUST(u);
  p.lean = 0.1 + k * 0.55;
  p.nod = k * 0.5;
  for (const side of [L, R]) hand(p, side, sideOf(side) * 0.17, 1.38, 0.44, 0.3);
  ease(p, ON(u));
  lunge(p, Math.max(0, k));
};

/** Up, over the top and down with the heel. */
export const axeKick = (p, u) => {
  const up = track(0, 0, 0.32, 1, 0.52, 0.25, 0.7, 0, 1, 0)(u);
  step(p, R, 0.1 * up, 1.5 * up, mix(-0.17, 0.62, ON(u)));
  step(p, L, 0, 0, 0);
  p.lean = mix(p.lean, -0.35, up);
};

/** The back of a fist, after once round. */
export const backfist = (p, u) => {
  const k = Math.max(0, THRUST(u));
  const a = -1.5 * (1 - k);
  p.turn = -ROUND(u) * TAU;
  hand(p, R, Math.sin(a) * 0.62, 1.5, Math.cos(a) * 0.62 + 0.06, 0.5);
  ease(p, ON(u));
  p.twist = mix(p.twist, -0.3, k);
};

/** Turns in, takes them over the shoulder and faces them again on the other side. */
export const shoulderThrow = (p, u) => {
  const k = TOSS(u);
  p.turn = Math.PI * k;
  p.ahead = GO(u) * 1.5;
  p.swaps = true;
  const down = OVER(u);
  p.lean = 0.1 + 0.85 * down;
  p.drop = 0.12 + 0.12 * down;
  hand(p, L, 0.16, mix(1.55, 0.8, down), mix(0.2, 0.55, down), 0.3);
  hand(p, R, -0.16, mix(1.6, 0.8, down), mix(0.16, 0.55, down), 0.3);
  ease(p, ON(u));
};

/** Gets there in the air: `height` metres of it. */
export const leap = (move, height = 0.45) => (p, u) => {
  move(p, u);
  p.rise += HOP(u) * height;
};

/** All the way round before it lands. */
export const spun = (move, turns = 1) => (p, u) => {
  move(p, u);
  p.turn += ROUND(u) * TAU * turns;
};
