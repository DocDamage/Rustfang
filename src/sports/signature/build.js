// Turns a driver's row of signature moves into clips. Everything a row leaves out is played the textbook way, so a row
// only has to say what is this driver's own. The poses are in the terms of ../pose.js, for a right-hander.
//
//   shot:   [name, set, release, rise]            jump shot: ball at the set point, the follow-through, leg lengths up
//   dunk:   [name, hand, turn, gather, peak, slam]  hand is 'R', 'L' or 'both'; turn is degrees spun in the air
//   handle: [name, way, load, exit]               crossover: way is 'low', 'back' or 'hang'
//   stance: [name, pose, waggle]                  waiting at the plate
//   swing:  [name, load, contact, finish]
//   pitch:  [name, windup, kick, cock, release, finish]
//   pass:   [name, cock, release, finish]         the quarterback's throw
//   juke:   [name, plant, cut, away]              away is metres a second to the left once past
//   hoop, homer, score: [name, base, ...keys]     celebrations: a made basket, a home run and a touchdown
import { BASE, clip, pose } from '../pose.js';

const BALL = 'basketball', PIGSKIN = 'football';
const feet = (toe) => ({ RF: [0.13, 0, 0.02, toe], LF: [0.13, 0, -0.04, toe] });
const landed = { rise: 0, RF: [0.18, 0, 0, 0], LF: [0.18, 0, 0.02, 0], h: [0, -0.17, 0], p: [8], c: [10] };

function shot([name, set = {}, release = {}, rise = 0.32]) {
  const up = { h: [0, 0, 0.02], p: [0], c: [-3], g: [-0.55, 0.62, 0.36], a: [-0.35, -0.6, -0.7], ...set };
  return clip(name, { prop: BALL, base: 'threat', home: true, time: 1.25,
    ball: [[0, 'both'], [0.52, 'fly 0 3.05 6.2 1.05']], note: 'Signature jump shot.' },
  [0.18, { h: [0, -0.3, -0.1], p: [20], c: [22], g: [-0.6, -0.25, 0.5], a: [-0.6, -0.3, -0.6], RF: [0.17, 0, 0],
    LF: [0.17, 0, 0.03] }],
  [0.42, { ...feet(34), rise: rise * 0.8, ...up }],
  [0.54, { rise, w: 0, R: [0.75, 0.93, 0.36, 24, -20], L: [0.95, 0.62, 0.42, 30], n: [-8], f: [0, 0.8] }],
  [0.66, { R: [0.75, 0.9, 0.42, 24, 58], ...release }], [0.9, { ...landed }]);
}

function dunk([name, hand = 'R', turn = 0, gather = {}, peak = {}, slam = {}]) {
  const two = hand === 'both', arm = two ? {} : { w: 0, [hand]: [0.8, 0.98, 0.1, 14, -20] };
  const off = two ? {} : { [hand === 'R' ? 'L' : 'R']: [1.7, 0.05, 0.25, 40] };
  return clip(name, { prop: BALL, base: 'dribble', time: 1.75, rim: true,
    ball: [[0, 'both'], ...(two ? [] : [[0.4, hand]]),
    [0.92, 'fly 0 1.1 1.1 .5']], note: 'Signature dunk.' },
  [0.18, { g: [-0.6, -0.4, 0.42], a: [-1, 0, 0], w: 1, h: [0, -0.22, 0.05], RF: [0.13, 0, 0.42],
    LF: [0.13, 0.12, -0.36, 40], c: [16], go: 6 }],
  [0.38, { h: [0, -0.3, 0], LF: [0.13, 0, 0.26, 0], RF: [0.13, 0.16, -0.3, 40], ...gather, go: 5.4 }],
  [0.72, { rise: 0.78, h: [0, 0, 0], p: [-4], c: [-14], turn: turn * 0.7, RF: [0.15, 0.4, 0.16, 30],
    LF: [0.14, 0.16, -0.24, 44], ...(two ? { g: [0, 0.94, 0.06] } : { ...arm, ...off }), n: [-14], f: [0.8, 0.8],
    ...peak, go: 4 }],
  [0.92, { rise: 0.8, turn, c: [16], p: [6], ...(two ? { g: [0, 0.74, 0.62] } : { [hand]: [0.7, 0.7, 0.66, 20, 40] }),
    f: [1, 1], ...slam, go: 2.4 }],
  [1.12, { rise: 0.52, RF: [0.18, 0.2, 0.1, 30], LF: [0.18, 0.16, 0.06, 30], go: 0 }],
  [1.4, { ...landed, turn, rise: 0, tip: 0, roll: 0, h: [0, -0.32, 0], w: 0, R: [1.6, -0.4, 0.4, 40],
    L: [1.6, -0.4, 0.4, 40], RF: [0.26, 0, 0, 0], LF: [0.26, 0, 0, 0], c: [24, 0, 0], p: [14, 0, 0] }],
  [1.75, { h: [0, -0.06, 0], c: [2], p: [2] }]);
}

function handle([name, way = 'low', load = {}, exit = {}]) {
  const path = way === 'hang' ? [[0, 'bounceR'], [0.14, 'R'], [0.34, 'arc R L low'], [0.58, 'bounceL']]
    : [[0, 'bounceR'], [0.22, 'arc R L ' + way], [0.46, 'bounceL']];
  return clip(name, { prop: BALL, base: 'dribble', home: true, time: 0.86, ball: path, note: 'Signature crossover.' },
    [0.2, { h: [-0.12, -0.3, 0], c: [22, -8, -8], R: [1.6, -0.76, 0.5, 20, 20], RF: [0.42, 0, 0.14], LF: [0.22, 0, 0],
      L: [1.4, -0.64, 0.4, 30], slip: -3, ...load }],
    [0.42, { h: [0.08, -0.34, 0.02], c: [26, 14, 6], R: [0.4, -0.7, 0.56, 30, 30], L: [1.3, -0.76, 0.5, 20, 16],
      slip: 3 }],
    [0.64, { h: [0.1, -0.26, 0.06], c: [24, 6, 8], L: [1.45, -0.62, 0.5, 20, 12], R: [1.4, -0.5, 0.3, 40],
      LF: [0.24, 0, 0.36], RF: [0.18, 0, -0.32, 40], go: 5, slip: 3, ...exit }]);
}

/** The waiting pose, and the clip that breathes on it. */
function stance([name, own = {}, waggle = {}]) {
  const held = pose(BASE.bat, own);
  return { held, clip: from(held, name, { prop: 'bat', time: 1.5, loop: true, note: 'Signature batting stance.' },
    [0.5, { h: [0, -0.15, -0.06], ...waggle }], [1, {}]) };
}

/** A clip that starts from a pose of the driver's own instead of one of the shared ones. */
function from(held, name, info, ...keys) {
  const key = 'own ' + name;
  BASE[key] = held;
  try { return clip(name, { ...info, base: key }, ...keys); } finally { delete BASE[key]; }
}

function swing([name, load = {}, contact = {}, finish = {}], held) {
  return from(held, name, { prop: 'bat', time: 1.35, hits: [0.48], note: 'Signature swing.' },
    [0.2, { h: [0, -0.15, -0.1], LF: [0.05, 0.12, 0.2, 14], c: [10, -26], p: [10, -72], w: 1, ...load }],
    [0.36, { LF: [0.06, 0, 0.44, 0, -10], h: [0, -0.18, 0.04], p: [14, -40], c: [12, -28], g: [-1.05, -0.1, 0.2],
      a: [-0.6, 0.38, -0.7] }],
    [0.48, { p: [12, 4], c: [14, 8], g: [0, -0.42, 0.62], a: [-0.95, -0.2, 0.25], RF: [0.18, 0, -0.17, 34, 10],
      f: [0.5, 1], n: [10, -6], ...contact }],
    [0.6, { p: [10, 22], c: [10, 32], g: [0.8, -0.2, 0.56], a: [0.75, 0.05, 0.65] }],
    [0.82, { p: [8, 28], c: [-4, 44], g: [1.25, 0.14, 0.12], a: [-0.2, 0.3, -0.95], RF: [0.16, 0, -0.14, 48, 0],
      n: [-10],
      ...finish }], [1.35, {}]);
}

function pitch([name, windup = {}, kick = {}, cock = {}, release = {}, finish = {}]) {
  return clip(name, { prop: 'glove', base: 'set', time: 2.35,
    ball: [[0, 'both'], [0.92, 'R'], [1.46, 'fly 0 .9 9 .46']],
    note: 'Signature pitch.' },
  [0.36, { g: [0, 0.1, 0.4], h: [0, -0.02, -0.04], p: [0, -40], c: [-2, 0], ...windup }],
  [0.82, { g: [-0.1, -0.3, 0.42], p: [-4, -94], c: [4, -14], LF: [0.04, 0.6, 0.18, 24], h: [0, -0.04, -0.02],
    ...kick }],
  [1.16, { w: 0, R: [1.75, 0.2, -0.34, 74, -40], L: [1.5, 0, 0.62, 40], p: [0, -46], c: [-6, -54],
    LF: [0.1, 0.05, 0.6, 0, 10], RF: [0.1, 0, -0.16, 14, 60], h: [0, -0.24, 0.2], go: 1.8, ...cock }],
  [1.34, { R: [1.75, 0.5, 0, 70, -50], c: [-6, -8], p: [4, 4], LF: [0.12, 0, 0.74, 0, 0], RF: [0.12, 0, -0.4, 46],
    h: [0, -0.32, 0.3], go: 1 }],
  [1.46, { R: [0.7, 0.24, 0.86, 30, 34], L: [1.25, -0.35, 0.05, 60], c: [26, 24], p: [14, 16], f: [0.8, 1],
    ...release }],
  [1.68, { R: [-0.9, -0.66, 0.42, 30, 40], L: [1.5, -0.55, -0.2, 50], c: [36, 34], p: [22, 20],
    RF: [0.2, 0.34, -0.34, 60],
    h: [0, -0.28, 0.38], go: 0, ...finish }],
  [2.05, { RF: [0.3, 0, 0.42, 0], LF: [0.26, 0, 0.36], h: [0, -0.26, 0.36], c: [24, 0, 0], p: [18, 0, 0],
    R: [1.2, -0.7, 0.5, 20, 0], L: [1, -0.5, 0.6, 24], n: [0, 0], turn: 0, roll: 0 }], [2.35, { h: [0, -0.22, 0.34] }]);
}

function pass([name, cock = {}, release = {}, finish = {}]) {
  return clip(name, { prop: PIGSKIN, base: 'ready', time: 1.15,
    ball: [[0, 'both'], [0.16, 'R'], [0.44, 'fly 0 1.4 14 .8']],
    note: 'Signature throw.' },
  [0.02, { g: [-0.6, -0.16, 0.42], a: [-0.8, 0.5, -0.3], w: 1, p: [4, -36], c: [4, -14], h: [0, -0.1, 0],
    RF: [0.2, 0, -0.14, 0, 40], LF: [0.16, 0, 0.14] }],
  [0.26, { w: 0, R: [1.75, 0.36, -0.22, 72, -30], L: [1.35, -0.05, 0.62, 40], c: [-2, -48], p: [0, -36],
    LF: [0.13, 0, 0.4, 0, 0], RF: [0.18, 0, -0.18, 20, 40], h: [0, -0.14, 0.04], ...cock }],
  [0.44, { R: [0.85, 0.52, 0.72, 24, 30], L: [1.3, -0.4, 0, 60], c: [16, 18], p: [8, 10], RF: [0.18, 0, -0.2, 40, 10],
    h: [0, -0.14, 0.12], f: [0.6, 1], ...release }],
  [0.66, { R: [-0.7, -0.45, 0.6, 30, 50], c: [22, 26], RF: [0.18, 0.14, -0.1, 50], ...finish }],
  [1.15, { RF: [0.2, 0, 0.16, 0], LF: [0.18, 0, 0.3], c: [8, 0, 0], p: [4, 0, 0], R: [1.2, -0.7, 0.3, 20, 0],
    L: [1.2, -0.7, 0.3, 20], h: [0, -0.06, 0.1], rise: 0, turn: 0 }]);
}

function juke([name, plant = {}, cut = {}, away = 5.5]) {
  return clip(name, { prop: PIGSKIN, base: 'tuck', time: 0.72, ball: [[0, 'tuckR']], note: 'Signature juke.' },
    [0.16, { h: [-0.16, -0.3, 0], c: [18, -14, -14], p: [12, 0, -6], RF: [0.46, 0, 0.14, 0, 24],
      LF: [0.14, 0.12, 0, 20],
      L: [1.6, -0.3, 0.4, 40], n: [0, -20], slip: -3.5, go: 3.6, ...plant }],
    [0.38, { h: [0.14, -0.26, 0.06], c: [22, 16, 12], p: [14, 10, 6], LF: [0.4, 0, 0.26, 0, 20],
      RF: [0.16, 0.05, -0.3, 46],
      n: [0, 14], slip: away, go: 5, ...cut }],
    [0.72, { h: [0, -0.12, 0.02], c: [16, 0, 0], p: [12, 0, 0], RF: [0.13, 0.16, 0.3, 10], LF: [0.13, 0, -0.32, 46],
      L: [1.2, -0.5, 0.3, 20], n: [0, 0], turn: cut.turn ? 360 * Math.sign(cut.turn) : 0, rise: 0, slip: 0, go: 8 }]);
}

const party = (kind, note) => ([name, base, ...keys]) => clip(name, { base, note, prop: kind,
  time: keys.at(-1)[0] + 0.3, home: !keys.reduce((tip, [, k]) => k.tip ?? tip, 0),
    ball: kind === 'football' ? [[0, 'tuckR'], [0.3, 'none']] : [] }, ...keys);

const makers = { shot, dunk, handle, pitch, pass, juke, hoop: party('', 'After a made basket.'),
  homer: party('', 'After a home run.'), score: party(PIGSKIN, 'After a touchdown.') };
export const KEY_MOVES = ['shot', 'dunk', 'handle', 'stance', 'swing', 'pitch', 'pass', 'juke', 'hoop', 'homer',
  'score'];

/** All eleven clips for one driver's row. */
export function signatureClips(row) {
  const { held, clip: waiting } = stance(row.stance ?? ['Batting stance']);
  const out = { stance: waiting, swing: swing(row.swing ?? ['Swing'], held) };
  for (const [key, make] of Object.entries(makers)) {
    out[key] = make(row[key] ?? (['hoop', 'homer', 'score'].includes(key)
      ? ['Fist pump', 'stand', [0.3, { R: [1.2, -0.1, 0.5, 70], f: [1, 0.6] }], [0.5, { R: [1.2, -0.5, 0.4, 80] }]]
      : [key]));
  }
  return out;
}
