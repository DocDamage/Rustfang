// Who does what to whom, blow by blow. All of it follows from the two people and the moment they squared up, so it
// comes out the same whoever asks.
import { BLOWS, BRAWL } from '../../../config/brawl.js';
import { ROLES, roleIndex } from '../../../config/folk.js';
import { luck } from '../../../crowd/cast.js';
import { DODGE, HURT, knockout, thrown } from './answers.js';
import { CALL_FIGHTS } from './signatures-calls.js';
import { DUTY_FIGHTS, SCENE_FIGHTS } from './signatures-duty.js';
import { INDOOR_FIGHTS } from './signatures-indoors.js';
import { EVERYDAY_FIGHTS, NEIGHBOR_FIGHTS } from './signatures-neighbors.js';
import { MUSIC_FIGHTS_1 } from './signatures-musicians-1.js';
import { MUSIC_FIGHTS_2 } from './signatures-musicians-2.js';
import { NIGHT_FIGHTS } from './signatures-nights.js';
import { OUTDOOR_FIGHTS } from './signatures-outdoors.js';
import { STREET_FIGHTS } from './signatures-streets.js';
import { BASIC, FANCY } from './shared.js';
import { BODY, L, R, hand, step, tool } from '../pose.js';
import { mix, round, sway, track } from '../moves.js';
import { GAP, LAND, close, ease, guard } from './stance.js';

export const SIGNATURES = { ...STREET_FIGHTS, ...INDOOR_FIGHTS, ...OUTDOOR_FIGHTS, ...NIGHT_FIGHTS, ...CALL_FIGHTS,
  ...SCENE_FIGHTS, ...DUTY_FIGHTS, ...NEIGHBOR_FIGHTS, ...EVERYDAY_FIGHTS, ...MUSIC_FIGHTS_1, ...MUSIC_FIGHTS_2 };
for (const { name, routine } of ROLES) {
  if (routine) SIGNATURES[name] = SIGNATURES[routine];
}
const OWN = ROLES.map(({ name }) => SIGNATURES[name]);
const PAUSE = 0.16; // seconds between one move and the next
const SETTLE = 0.5; // and before the first
const MIDDLE = 0.9; // metres up, where they are turned about
const LAST = 4.4; // seconds kept for the knockout and what comes after
const CIRCLE = 1.7; // seconds to walk back round to their own side after a throw
const HEIGHT = { head: 1.5, chin: 1.55, body: 1.12, push: 1.2, spin: 1.35, shin: 0.4, swept: 0.3, daze: 1.55,
  crown: 1.7,
  face: 1.5, ears: 1.5, launch: 1.2, pulled: 1.4, thrown: 0.4 };
const DODGES = { shin: 'jump', swept: 'jump', head: 'duck', crown: 'slip', face: 'duck', spin: 'duck' };
const smooth = (k) => k * k * (3 - 2 * k);
const CHEER = track(0, 0, 0.1, 1, 0.75, 1, 0.9, 0, 1, 0);

/** Everything somebody can do: what everybody can, and then the three only their trade has. */
export const movesOf = (who) => [...BASIC, ...FANCY, ...OWN[roleIndex(who)]];

/**
 * Picks a move for exchange number `i`, with `left` seconds to go. They start simple and end with something of their
 * own.
 */
function choose(who, seed, i, left) {
  const [kind, pick] = [luck(seed, i * 5 + 1), luck(seed, i * 5 + 2)];
  const own = OWN[roleIndex(who)];
  const list = i === 0 ? BASIC : kind < 0.3 ? BASIC : kind < 0.55 ? FANCY : own;
  const fits = list.filter(({ aim, time }) => aim !== 'thrown' || left > time + CIRCLE + 0.4);
  return fits[Math.floor(pick * fits.length)];
}

/** A move of the given kind that works on a machine, which nobody can throw over their shoulder. */
export function against(who, kind, k) {
  const list = { basic: BASIC, fancy: FANCY, own: OWN[roleIndex(who)] }[kind];
  const fits = list.filter(({ aim }) => aim !== 'thrown');
  return fits[Math.floor(k * fits.length)];
}

function answerTo(move, seed, i) {
  const k = luck(seed, i * 5 + 3);
  if (move.aim === 'thrown' || k < 0.58) return 'hit';
  return k < 0.8 ? 'block' : DODGES[move.aim] ?? 'slip';
}

/** The list of exchanges: when each starts, who has the move, and what becomes of it. */
export function plotOf(one, other, seed) {
  const beats = [];
  let at = SETTLE;
  let turn = luck(seed, 0) < 0.5 ? 0 : 1;
  for (let i = 0; ; i++) {
    const who = turn ? other : one;
    const left = BRAWL.time - LAST - at;
    const own = OWN[roleIndex(who)].filter((m) => m.aim !== 'thrown');
    const last = left < 2.1;
    const move = last ? own[Math.floor(luck(seed, 777) * own.length)] : choose(who, seed, i, left);
    beats.push({ at, move, turn, last, answer: last ? 'hit' : answerTo(move, seed, i) });
    if (last) return beats;
    at += move.time;
    if (move.aim === 'thrown') {
      beats.push({ at, circle: true });
      at += CIRCLE;
    }
    at += PAUSE;
    turn = luck(seed, i * 5 + 4) < 0.72 ? 1 - turn : turn;
  }
}

/** A burst where it lands: a big one, or a small one off somebody's arms. */
function mark(p, u, { move, answer }) {
  const v = (u - LAND) / 0.2;
  if (v < 0 || v > 1 || (answer !== 'hit' && answer !== 'block')) return;
  const size = Math.sin(Math.min(1, v * 1.6 + 0.25) * Math.PI * 0.9) * (answer === 'hit' ? 1 : 0.6);
  // The tool goes along with however they are turned and tipped over, so this takes that off again.
  const far = GAP - p.ahead - 0.22;
  const [y, ahead] = [HEIGHT[move.aim] - p.rise - MIDDLE, far * Math.cos(p.turn)];
  const [c, s] = [Math.cos(p.pitch), Math.sin(p.pitch)];
  tool(p, answer === 'hit' ? 'pow' : 'puff', BODY, 0, -p.turn, v * 0.5 + move.reach * 7, -far * Math.sin(p.turn),
    y * c + ahead * s + MIDDLE, ahead * c - y * s).size = Math.max(0.05, size);
}

export function strike(p, beat, u, t) {
  close(p, u, beat.move.reach);
  const near = p.ahead;
  p.ahead = 0;
  beat.move.pose(p, u, t);
  if (!p.swaps) p.ahead += near;
  mark(p, u, beat);
}

export function take(p, { move, answer }, u, t) {
  if (answer !== 'hit') DODGE[answer](p, Math.max(0, (u - 0.2) / 0.8), t);
  else if (move.aim === 'thrown') thrown(p, u);
  else if (u > LAND) HURT[move.aim](p, (u - LAND) / (1 - LAND), t);
}

/** Pleased with themselves. */
function cheer(p, w, t) {
  const k = CHEER(w);
  const pump = sway(t, 0.7);
  hand(p, L, 0.3, 1.78 + pump * 0.12, 0.12, 0.2);
  hand(p, R, -0.3, 1.78 + pump * 0.12, 0.12, 0.2);
  ease(p, k);
  Object.assign(p, { twist: mix(-0.28, 0, k), nod: -0.2 * k, lean: 0.1 - 0.14 * k, rise: Math.max(0,
    pump) * 0.07 * k });
}

/** Round each other, eyes on the other one, from the far side back to their own: `k` from 0 to 1. */
function circle(p, k) {
  const angle = Math.PI * (1 + k);
  Object.assign(p, { turn: angle, ahead: (GAP / 2) * (1 - Math.cos(angle)), aside: (-GAP / 2) * Math.sin(angle) });
  for (const [side, by] of [[L, 0], [R, 0.5]]) {
    const beat = round(k * 4 + by, 1);
    step(p, side, 0.12 * Math.cos(beat * Math.PI * 2), 0.07 * Math.max(0, Math.sin(beat * Math.PI * 2)), side === L
      ? 0.1 : -0.1);
  }
}

/** Lays into a machine, `s` seconds into a blow of theirs. `k`, from 0 to 1, picks the move. */
export function actAssault(p, who, kind, k, s, t) {
  guard(p, t);
  const { every, lands } = BLOWS[kind];
  if (kind === 'cheer') {
    cheer(p, Math.min(1, s / every), t);
    return p;
  }
  const move = against(who, kind, k);
  const u = LAND + (s - lands) / move.time;
  if (u > 0 && u < 1) strike(p, { move, answer: 'hit' }, u, u * move.time);
  return p;
}

/** Poses the `mine` half (0 or 1) of a fight, `s` seconds in. */
export function actBout(p, plot, mine, s, t) {
  guard(p, t + mine * 0.27);
  let i = plot.length - 1;
  while (i > 0 && plot[i].at > s) i -= 1;
  const beat = plot[i];
  if (s < beat.at) return p;
  if (beat.circle) {
    if (s < beat.at + CIRCLE) circle(p, smooth((s - beat.at) / CIRCLE));
    return p;
  }
  const u = (s - beat.at) / beat.move.time;
  if (!beat.last) {
    if (u < 1) (beat.turn === mine ? strike : take)(p, beat, u, t);
    return p;
  }
  const lands = beat.at + beat.move.time * LAND;
  const w = Math.min(1, (s - lands) / (BRAWL.time - lands - 0.1));
  if (beat.turn !== mine) {
    if (w > 0) knockout(p, w, t);
  } else if (u < 1) strike(p, beat, u, t);
  else cheer(p, Math.min(1, (u - 1) / ((BRAWL.time - beat.at) / beat.move.time - 1)), t);
  return p;
}
