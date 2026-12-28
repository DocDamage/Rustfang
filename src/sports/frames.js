// The frames that are drawn: 120 a second for every move, made from its key poses the first time it is played.
//
// The rules of the games read the key poses themselves (sampleClip in pose.js), so nothing here can move a player, time
// a throw or change a score. It only decides what happens between the keys on screen:
//   arcs      hands swing round the shoulder instead of cutting straight through the body
//   steps     a foot that has to travel over the floor is picked up, and one that stands stays where it stands
//   easing    no joint starts or stops with a jerk
//   overlap   hips lead, then the chest, the arms and last the wrists, which swing a little past the end and settle
// At a contact (the ball arriving or leaving, the bat on the ball) every frame is exactly the key pose.
import { AT, sampleClip, SIZE } from './pose.js';
import { clamp01, smooth } from '../core/maths.js';

export const RATE = 120;
const DT = 1 / RATE, TAIL = 0.3, NEAR = 0.1, SOFT = 0.018, LEG = 0.87;
const span = (at, n) => Array.from({ length: n }, (_, i) => at + i);
const HANDS = [AT.R, AT.L], FEET = [AT.RF, AT.LF];
// Channels that follow, how quickly (swings a second) and how firmly (1 never swings past).
const FOLLOW = [
  [span(AT.c, 3), 9, 0.9], [span(AT.n, 3), 6, 0.8], [HANDS.flatMap((c) => span(c, 3)), 6.4, 0.7],
  [HANDS.map((c) => c + 3), 5.2, 0.68], [HANDS.map((c) => c + 4), 4.6, 0.6], [[...span(AT.g, 3), ...span(AT.a, 3)], 7.5,
    0.78], [span(AT.f, 3), 5, 1],
];
const EASED = [...span(AT.h, 3), ...span(AT.p, 3), ...FOLLOW.flatMap(([list]) => list),
  ...FEET.flatMap((c) => span(c, 5))];

/** When a move has to be exactly where its keys say: whatever the ball does, and the times it names itself. */
const contactsOf = ({ ball, hits = [], release }) => [...ball.map(([t]) => t).filter((t) => t > 0), ...hits,
  ...(release ? [release] : [])];

// Hands are measured in half shoulder widths near the middle and in arm lengths beyond the shoulder.
const outOf = (x) => (x > 1 ? x - 1 : x < -1 ? x + 0.36 : (x - 1) * 0.32);
const backTo = (d) => (d > 0 ? d + 1 : d < -0.64 ? d - 0.36 : d / 0.32 + 1);

/** Bows the way of each hand outward wherever a straight line between two keys would fold the arm up. */
function arcs(frames, { times, poses }, at) {
  for (const c of HANDS) {
    const far = poses.map((p) => Math.hypot(outOf(p[c]), p[c + 1], p[c + 2]));
    for (const [n, p] of frames.entries()) {
      const t = at(n);
      let i = 0;
      while (i < times.length - 2 && t >= times[i + 1]) i++;
      if (times.length < 2) return;
      const u = clamp01((t - times[i]) / (times[i + 1] - times[i])), long = far[i] + (far[i + 1] - far[i]) * smooth(u);
      const x = outOf(p[c]), y = p[c + 1], z = p[c + 2], now = Math.hypot(x, y, z), short = long - now;
      if (short < 0.02) continue;
      const push = 0.6 * short * Math.min(1, short / 0.1), dx = x + 0.12, dz = z + 0.3;
      const size = Math.hypot(dx, y, dz) || 1;
      p[c] = backTo(x + (dx / size) * push);
      p[c + 1] = y + (y / size) * push;
      p[c + 2] = z + (dz / size) * push;
    }
  }
}

/** Feet on the floor while the body travels: they hold their place, and are lifted when they cannot. */
function steps(frames, loop) {
  const count = frames.length, gone = [0], slid = [0];
  for (let n = 1; n < count; n++) {
    gone.push(gone[n - 1] + (frames[n][AT.go] * DT) / LEG);
    slid.push(slid[n - 1] + (frames[n][AT.slip] * DT) / LEG);
  }
  if (Math.abs(gone.at(-1)) + Math.abs(slid.at(-1)) < 0.02 && !loop) return;
  for (const [i, c] of FEET.entries()) {
    const side = i ? 1 : -1, lift = new Float32Array(count);
    for (let n = 1; n < count; n++) {
      const p = frames[n], q = frames[n - 1];
      const down = clamp01(1 - p[c + 1] / 0.05) * clamp01(1 - p[AT.rise] / 0.05) * clamp01(1 - Math.abs(p[AT.tip]) / 25)
        * (p[AT.rise] < -0.05 ? 0 : 1);
      const ahead = (p[c + 2] - q[c + 2] + gone[n] - gone[n - 1]) * RATE;
      const left = ((p[c] - q[c]) * side + slid[n] - slid[n - 1]) * RATE;
      lift[n] = down * 0.075 * smooth(clamp01((Math.hypot(ahead, left) - 0.5) / 3.2));
    }
    // A step rises and falls over a few frames; it does not flicker.
    const soft = blur(lift, 0.035, loop);
    for (let n = 0; n < count; n++) frames[n][c + 1] += soft[n];
  }
}

function blur(list, width, loop) {
  const reach = Math.ceil((width * 3) / DT), n = list.length, out = new Float32Array(n), bell = [];
  let sum = 0;
  for (let k = -reach; k <= reach; k++) sum += bell[k + reach] = Math.exp(-0.5 * ((k * DT) / width) ** 2);
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let k = -reach; k <= reach; k++) {
      const j = i + k;
      v += bell[k + reach] * list[loop ? ((j % n) + n) % n : Math.min(n - 1, Math.max(0, j))];
    }
    out[i] = v / sum;
  }
  return out;
}

/** Rounds off one channel and then gives back what that took from the keys. */
function ease(list, keys, loop) {
  const out = blur(list, SOFT, loop), off = keys.map((k) => list[k] - out[k]);
  for (let i = 0, k = 0; i < out.length; i++) {
    while (k < keys.length - 2 && i >= keys[k + 1]) k++;
    if (keys.length < 2) break;
    out[i] += off[k] + (off[k + 1] - off[k]) * smooth(clamp01((i - keys[k]) / (keys[k + 1] - keys[k])));
  }
  return out;
}

/** A spring drawn along by a channel. Loops go round until they repeat themselves. */
function trail(list, speed, firm, loop) {
  const n = list.length, out = new Float32Array(n), w = speed * Math.PI * 2, laps = loop ? 3 : 1;
  let y = list[0], v = 0;
  for (let lap = 0; lap < laps; lap++) for (let i = 0; i < n; i++) {
    const x = list[i], way = (x - list[i ? i - 1 : loop ? n - 1 : 0]) * RATE;
    // Half the speed of what it follows is passed straight on, so it lags by a few hundredths of a second at most.
    v += DT * (w * w * (x - y) + 2 * firm * w * (way * 0.55 - v));
    y += v * DT;
    out[i] = y;
  }
  return out;
}

function bake(clip) {
  const { length, loop, times } = clip, count = Math.max(2, Math.round(length * RATE) + (loop ? 0 : 1));
  const step = loop ? length / count : length / (count - 1), all = count + (loop ? 0 : Math.round(TAIL * RATE));
  const at = (n) => Math.min(length, n * step), frames = [];
  for (let n = 0; n < all; n++) frames.push(sampleClip(clip, loop ? n * step : at(n), new Float32Array(SIZE)));
  arcs(frames, clip, at);
  steps(frames, loop);
  const keys = [...new Set(times.map((t) => Math.min(all - 1, Math.round(t / step))))], hits = contactsOf(clip);
  const near = (n, t) => 1 - smooth(clamp01(Math.abs(n * step - t) / NEAR));
  const exact = frames.map((_, n) => Math.max(0, ...hits.map((t) => near(n, t))));
  for (const c of new Set(EASED)) {
    const eased = ease(frames.map((p) => p[c]), keys, loop);
    frames.forEach((p, n) => { p[c] = eased[n]; });
  }
  for (const [list, speed, firm] of FOLLOW) for (const c of list) {
    const from = frames.map((p) => p[c]), late = trail(from, speed, firm, loop);
    frames.forEach((p, n) => { p[c] = late[n] + (from[n] - late[n]) * exact[n]; });
  }
  for (const p of frames) for (const c of FEET) p[c + 1] = Math.max(0, p[c + 1]);
  return { frames, step, count: all };
}

const made = new WeakMap();
export function framesOf(clip) {
  if (!made.has(clip)) made.set(clip, bake(clip));
  return made.get(clip);
}

/** Writes the drawn pose of a clip at `t` seconds into `out`. */
export function drawClip(clip, t, out) {
  const { frames, step, count } = framesOf(clip), { length, loop } = clip;
  const n = loop ? (((t % length) + length) % length) / step : Math.min(count - 1, Math.max(0, t / step));
  const i = Math.min(count - 1, Math.floor(n)), next = loop ? (i + 1) % count : Math.min(count - 1, i + 1);
  const a = frames[i], b = frames[next];
  for (let c = 0; c < SIZE; c++) {
    const way = b[c] - a[c];
    // The last frame of a loop leads into the first of the next, where whole turns do not count.
    out[c] = a[c] + (loop && Math.abs(way) > 180 ? 0 : way * (n - i));
  }
  return out;
}
