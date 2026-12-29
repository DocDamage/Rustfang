// What musicians have in common: keeping time, singing, and holding on to something with a neck.
// `q` is the show: q.beat runs from 0 to 32 and starts over, so everything here comes round in 1, 2, 4, 8, 16 or 32
// beats. In the street there is no show, and `busk` makes one up from the seconds they have been at it.
import { BODY, L, R, along, hand, tool } from '../pose.js';
import { mix, sway } from '../moves.js';
import { TAU, between } from '../jobs/common.js';
import { dance } from './phrases.js';

const sideOf = (side) => (side === L ? 1 : -1);

/** Seconds as a show of their own at `bpm`, going through `steps`. */
export function busk(t, bpm, steps) {
  const beat = (t * bpm) / 60;
  return { beat: beat % 32, steps, bpm, flash: 0, good: false };
}

/** 1 on every `every`th beat and quickly gone, `from` beats late. */
export const hit = (q, every = 1, from = 0) => Math.max(0, Math.cos(TAU * ((q.beat - from) / every))) ** 3;
/** From `a` to `b` and back in `every` beats. */
export const swings = (q, every, a = -1, b = 1, from = 0) => sway(q.beat - from, every, a, b);
/** 0, and 1 from beat `on` to beat `off` out of every `every`, with a little time to get there. */
export function during(q, on, off, every = 16) {
  const b = q.beat % every;
  const k = Math.min(1, Math.max(0, Math.min(b - on, off - b) / 0.8));
  return k * k * (3 - 2 * k);
}

/**
 * The steps of the show for somebody with their hands full. `k` is how much of it goes through the body, because
 * what they are holding stays where it is while they bend.
 */
export function groove(p, q, side = 1, k = 0.35) {
  const arms = dance(p, q, side);
  for (const key of ['lean', 'twist', 'sway', 'tilt', 'aside']) p[key] *= k;
  p.drop *= 0.6;
  if (Math.abs(p.turn) < 1.6) p.turn *= 0.6;
  return arms;
}

/** For a hem that reaches the floor: the feet stay under it. */
export function glides(p) {
  for (const foot of p.feet) Object.assign(foot, { y: foot.y * 0.15, z: foot.z * 0.4 });
}

/** Raises a hand when the house cheers on time. */
export function salutes(p, q, side = L) {
  if (!q.flash || !q.good) return;
  hand(p, side, sideOf(side) * 0.3, 1.92 - p.drop, 0.14, 0.3);
}

/** A microphone in hand `side`, at the mouth, and `away` from it as that goes to 1. */
export function sings(p, name, { side = R, away = 0, tilt = -0.55, big = 1 } = {}) {
  const s = sideOf(side);
  const [y, lean] = [1.37 - p.drop, p.lean];
  between(p, side, away, [s * 0.06, y - lean * 0.1, 0.24 + lean * 0.45], [s * 0.36, y, 0.42], 0.05);
  tool(p, name, side, mix(tilt, 0.1, away), 0, s * -0.35 * away).size = big;
}

/** On the floor (`x`, `z`) from where they started, and there it stays, however they turn. Goes after the steps. */
export function stays(p, name, x, z) {
  const [far, c, s] = [x - p.aside, Math.cos(p.turn), Math.sin(p.turn)];
  return tool(p, name, BODY, 0, -p.turn, 0, far * c - z * s, -p.rise, far * s + z * c);
}

/** A microphone on a stand, a step in front of them. */
export const stand = (p, name, z = 0.36) => stays(p, name, 0, z);

/**
 * Something with a neck across the body: `at` is its middle, `up` the angle of the neck, `neck` how far along the
 * left hand is, `long` where the picking hand is, and `pick` moves that across the strings. Returns the right hand.
 */
export function neck(p, name, { at = [-0.12, 1.02, 0.27], up = 0.48, far = 0.64, pick = 0, along: down = -0.02,
  size = 1, off = 0, fretGrip = false } = {}) {
  const y = at[1] - p.drop;
  const [c, s] = [Math.cos(up), Math.sin(up)];
  const on = (k, z) => [at[0] + c * k, y + s * k, at[2] + z];
  const neckTool = along(p, name, at[0], y, at[2], ...on(1, 0.05));
  neckTool.size = size;
  // The player sets the fret, and the prop follows the wrist that IK can actually reach.
  if (fretGrip) neckTool.left = far;
  hand(p, L, ...on(far, fretGrip ? 0.05 * far : 0.05), 0.3);
  if (off) return;
  const [x, h, z] = on(down, 0.085);
  hand(p, R, x - s * pick, h + c * pick, z, 0.3);
}

/** Across the back, neck up over the left shoulder. */
export const slung = (p, name, size = 1) => {
  along(p, name, -0.14, 0.98, -0.27, 0.24, 1.7, -0.25, Math.PI).size = size;
};

/** A stick in hand `side` that comes down on (`x`, `y`, `z`) as `k` goes to 1. */
export function beats(p, name, side, k, [x, y, z], long = 0.36) {
  const s = sideOf(side);
  const [hx, hy, hz] = [x * 0.72 + s * 0.05, y + 0.05 + 0.2 * (1 - k), z - long + 0.03];
  hand(p, side, hx, hy, hz, 0.2);
  along(p, name, hx, hy, hz, x, mix(y + 0.42, y, k), mix(z - 0.12, z, k));
}
