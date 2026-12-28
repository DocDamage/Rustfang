// Sports poses and clips. A pose says where the hands, feet, pelvis and ball are, in the driver's own proportions,
// and body.js works out the joints. One clip therefore fits the shortest and the tallest driver alike.
//
// Hands  R, L   [out, up, ahead, elbow, wrist] from the middle of the shoulder line. `out` is 0 on the midline, 1 at
//               the driver's own shoulder; the rest are arm lengths. Elbow and wrist are degrees.
// Feet  RF, LF  [out, up, ahead, toe, splay] in leg lengths from the ground under the pelvis; toe down is positive.
// Pelvis h      [left, up, ahead] away from standing, in leg lengths. p, c, n are pelvis, chest and neck in degrees:
//               [lean ahead, turn left, tip left]. The gaze stays level unless n says otherwise.
// Two hands     g is where a ball or bat is held, a which way it points (from ball to right hand, or along the
//               barrel) and w how firmly both hands are on it, 0 to 1.
// Whole body    rise (leaps, or -0.86 for lying on the ground), turn, tip, roll (degrees), go and slip (metres a
//               second ahead and to the left).
// Face       f  [shout, focus, surprise].
const LAYOUT = { h: 3, p: 3, c: 3, n: 3, R: 5, L: 5, RF: 5, LF: 5, g: 3, a: 3, w: 1, rise: 1, turn: 1, tip: 1, roll: 1,
  go: 1, slip: 1, f: 3 };
export const AT = {};
let size = 0;
for (const [key, n] of Object.entries(LAYOUT)) {
  AT[key] = size;
  size += n;
}
export const SIZE = size;
const SPINS = [AT.turn, AT.tip, AT.roll];
export const LEGS = new Uint8Array(SIZE); // channels a clip played on the run leaves alone
for (const key of ['RF', 'LF']) LEGS.fill(1, AT[key], AT[key] + LAYOUT[key]);
export const LOWER = new Uint8Array(SIZE); // channels a clip played from the waist up leaves alone
for (const key of ['h', 'p', 'RF', 'LF', 'rise', 'turn', 'tip', 'roll', 'go', 'slip']) {
  LOWER.fill(1, AT[key], AT[key] + LAYOUT[key]);
}

/** A copy of `from` with some channels changed. Short arrays leave their last numbers alone. */
export function pose(from, changes) {
  const out = Float32Array.from(from);
  for (const [key, value] of Object.entries(changes)) {
    if (!(key in LAYOUT)) throw Error('Unknown pose channel ' + key);
    if (typeof value === 'number') out[AT[key]] = value;
    else {
      if (value.length > LAYOUT[key]) throw Error('Too many numbers for ' + key);
      value.forEach((v, i) => { out[AT[key] + i] = v; });
    }
  }
  return out;
}

const blank = new Float32Array(SIZE);
blank[AT.a] = -1;
const from = (base, changes) => pose(base, changes);
const stand = from(blank, { h: [0, -0.025, 0], c: [3], R: [1.18, -0.93, 0.12, 12], L: [1.18, -0.93, 0.12, 12],
  RF: [0.14, 0, 0, 0, 9], LF: [0.14, 0, 0, 0, 9], g: [0, -0.5, 0.55] });
const ready = from(stand, { h: [0, -0.17, -0.07], p: [15], c: [17], R: [1.35, -0.62, 0.5, 24],
  L: [1.35, -0.62, 0.5, 24],
  RF: [0.29, 0, -0.03, 0, 14], LF: [0.29, 0, 0.03, 0, 14], f: [0, 0.45] });
export const BASE = {
  stand, ready,
  hips: from(stand, { R: [1.14, -0.74, 0.1, 84, 20], L: [1.14, -0.74, 0.1, 84, 20], h: [0.03, -0.03, 0],
    p: [0, 0, 4] }),
  threat: from(ready, { g: [-0.85, -0.42, 0.52], a: [-0.7, 0.2, -0.5], w: 1, c: [16, -14] }),
  dribble: from(ready, { c: [15, 10], R: [1.4, -0.62, 0.52, 20, 12], L: [1.5, -0.5, 0.42, 40] }),
  guard: from(ready, { h: [0, -0.24, -0.1], R: [2.05, -0.28, 0.45, 26], L: [2.05, -0.42, 0.42, 26], RF: [0.37],
    LF: [0.37] }),
  tuck: from(stand, { c: [10], R: [1.12, -0.52, 0.3, 26, 34], L: [1.35, -0.6, 0.32, 20] }),
  center: from(ready, { h: [0, -0.3, -0.05], p: [24], c: [16], R: [0.32, -0.72, 0.5, 14], L: [0.32, -0.72, 0.5, 14] }),
  three: from(ready, { h: [0, -0.36, -0.12], p: [46], c: [22], R: [0.62, -0.97, 0.34, 4], L: [1.3, -0.68, 0.2, 40],
    RF: [0.22, 0, -0.3, 30], LF: [0.24, 0, 0.02, 8], n: [-14] }),
  bat: from(stand, { h: [0, -0.13, -0.04], p: [10, -64], c: [12, -14], g: [-1.15, -0.02, 0.18], a: [-0.25, 0.86, -0.42],
    w: 1, RF: [0.2, 0, -0.17, 0, 40], LF: [0.04, 0, 0.25, 0, -34], n: [0, 4], f: [0, 0.7] }),
  set: from(stand, { p: [2, -72], c: [3, -8], g: [0.1, -0.42, 0.46], a: [-1, 0, -0.1], w: 1,
    RF: [0.09, 0, -0.07, 0, 58],
    LF: [-0.02, 0, 0.09, 0, -40], f: [0, 0.6] }),
  field: from(ready, { h: [0, -0.31, -0.1], p: [28], c: [20], R: [0.95, -0.92, 0.42, 14], L: [0.95, -0.92, 0.42, 14],
    RF: [0.36], LF: [0.36] }),
  crouch: from(ready, { h: [0, -0.58, -0.2], p: [16], c: [14], R: [0.75, -0.74, 0.1, 30], L: [0.72, -0.24, 0.66, 20],
    RF: [0.3, 0, 0.02, 26, 26], LF: [0.3, 0, 0.02, 26, 26] }),
  prone: from(stand, { tip: 86, rise: -0.86, R: [1.2, 0.5, 0.18, 10], L: [1.2, 0.5, 0.18, 10], RF: [0.16, 0.02, 0, 60],
    LF: [0.16, 0.02, 0, 60], n: [-32] }),
  supine: from(stand, { tip: -84, rise: -0.84, R: [2.2, -0.4, 0, 10], L: [2.2, -0.4, 0, 10], RF: [0.2, 0.24, 0.24],
    LF: [0.18, 0.04, 0.02], n: [18] }),
};

const wholeTurns = (x) => Math.sign(x) * Math.round(Math.abs(x) / 360) * 360;
/** Takes whole turns off a pose that has spun, which looks the same but does not have to unwind. */
export function unwind(p) {
  for (const c of SPINS) p[c] -= wholeTurns(p[c]);
  return p;
}
/** `to` as it is reached after spinning as far as `from` has: on round instead of all the way back. */
function spunOn(to, from) {
  const out = Float32Array.from(to);
  for (const c of SPINS) out[c] += wholeTurns(from[c]);
  return out;
}

/** Which hand the ball is in through a clip: [seconds, place]. See carry.js for the places. */
const heldAt = (track, t) => {
  let place = '';
  for (const [at, next] of track) if (t >= at) place = next;
  return place;
};

/**
 * A clip from hand-set keys: [seconds, changes]. Each key keeps whatever the one before it had. `base` is the pose it
 * starts from and `home` puts that pose back at the end. Speeds at the keys are chosen so nothing overshoots.
 *
 * `upper` plays it from the waist up while the legs run underneath. `run` says it has running legs of its own. `hits`
 * are the times something is touched, when the drawing has to be exact (see frames.js). `like` names the move this one
 * can stand in for in a game (see vary).
 */
export function clip(name, info, ...keys) {
  const { base = 'stand', time, loop = false, upper = false, ball = [], prop = '', home = false, blend = 0.12,
    note = '', rim = false, hits = [], run = false, like = '' } = info;
  if (!BASE[base]) throw Error('Unknown base ' + base + ' in ' + name);
  const times = [], poses = [];
  let last = BASE[base];
  for (const [t, changes] of keys) {
    last = pose(last, changes);
    times.push(t);
    poses.push(last);
  }
  // A first key this early only says how the move is held. Getting into it is up to whoever blends the moves.
  if (times[0] <= (loop ? 0.1 : 0.05)) times[0] = 0;
  if (times[0] !== 0) {
    times.unshift(0);
    poses.unshift(BASE[base]);
  }
  const end = time ?? times.at(-1);
  if (loop || home) {
    times.push(end + (times.at(-1) >= end ? 0.2 : 0));
    poses.push(spunOn(loop ? poses[0] : BASE[base], last));
  }
  for (let i = 1; i < times.length; i++) if (!(times[i] > times[i - 1])) throw Error(name + ' keys out of order');
  const length = times.at(-1), free = ball.find(([, place]) => place.startsWith('fly'));
  // Someone who finishes on the ground has to get up again, and `ends` says from which side.
  const lean = poses.at(-1)[AT.tip] % 360, ends = lean > 50 ? 'prone' : lean < -50 ? 'supine' : '';
  return { name, times, poses, ends, speeds: speeds(times, poses, loop), length, loop, upper, ball, prop, blend, note,
    base, rim, hits, run, like, source: { info, keys },
    release: free ? free[0] : 0, placeAt: (t) => heldAt(ball, t) };
}

/**
 * Another way of doing a move, for the eye only: a game goes by the first one's timing and travel whichever is shown.
 * `changes` is { seconds: channels to change at that key, or a new key }.
 */
export function vary({ name: like, source: { info, keys } }, name, note, changes) {
  const all = new Map(keys);
  for (const [t, change] of Object.entries(changes)) all.set(Number(t), { ...all.get(Number(t)), ...change });
  const sorted = [...all].sort((a, b) => a[0] - b[0]);
  return clip(name, { ...info, note, like, time: info.time ?? keys.at(-1)[0] }, ...sorted);
}

function speeds(times, poses, loop) {
  const n = times.length;
  const rate = (i, c) => (poses[i + 1][c] - poses[i][c]) / (times[i + 1] - times[i]);
  return poses.map((_, i) => {
    const out = new Float32Array(SIZE);
    const [a, b] = i > 0 && i < n - 1 ? [i - 1, i] : loop && n > 2 ? [n - 2, 0] : [-1, -1];
    if (a < 0) return out;
    for (let c = 0; c < SIZE; c++) {
      const [u, v] = [rate(a, c), rate(b, c)];
      if (u * v > 0) out[c] = Math.sign(u) * Math.min(Math.abs(u + v) / 2, 3 * Math.min(Math.abs(u), Math.abs(v)));
    }
    return out;
  });
}

/** Writes the clip's pose at `t` seconds into `out`. */
export function sampleClip({ times, poses, speeds: rates, length, loop }, t, out) {
  t = loop ? ((t % length) + length) % length : Math.min(length, Math.max(0, t));
  let i = 0;
  while (i < times.length - 2 && t >= times[i + 1]) i++;
  if (times.length === 1) {
    out.set(poses[0]);
    return out;
  }
  const h = times[i + 1] - times[i], u = (t - times[i]) / h, v = 1 - u;
  const [a, b, da, db] = [poses[i], poses[i + 1], rates[i], rates[i + 1]];
  const [k0, k1, m0, m1] = [(1 + 2 * u) * v * v, u * u * (3 - 2 * u), u * v * v * h, -u * u * v * h];
  for (let c = 0; c < SIZE; c++) out[c] = a[c] * k0 + b[c] * k1 + da[c] * m0 + db[c] * m1;
  return out;
}

const SWAPS = [['R', 'L'], ['RF', 'LF']];
const FLIPS = [AT.h, AT.p + 1, AT.p + 2, AT.c + 1, AT.c + 2, AT.n + 1, AT.n + 2, AT.g, AT.a, AT.turn, AT.roll, AT.slip];
/** The same pose for the other side of the body. */
export function mirror(p) {
  for (const [a, b] of SWAPS) {
    for (let i = 0; i < 5; i++) [p[AT[a] + i], p[AT[b] + i]] = [p[AT[b] + i], p[AT[a] + i]];
  }
  for (const i of FLIPS) p[i] = -p[i];
  return p;
}
export function otherPlace(place) {
  if (/^(fly|come|drop|meet)/.test(place)) return place.replace(/-?[\d.]+/, (x) => String(-x));
  return place.replace(/[RL](?= |$)/g, (side) => (side === 'R' ? 'L' : 'R'));
}

export function blendPose(a, b, k, out, keep = null) {
  for (let c = 0; c < SIZE; c++) out[c] = keep?.[c] ? a[c] : a[c] + (b[c] - a[c]) * k;
  return out;
}
