// Athletes in a ball game: how fast each driver runs, which move they are in the middle of and where it takes them.
// Nothing here draws; `f.athlete` tells the animator what to show (see ../animate.js).
import { rememberPrevious } from '../../core/fighter.js';
import { clamp01, damp, lerp, turnToward, wrapAngle, yawOf } from '../../core/maths.js';
import { suit } from '../../drivers/roster.js';
import { clipOf, waysOf } from '../book.js';
import { styleOf } from '../gait.js';
import { AT, sampleClip, SIZE } from '../pose.js';

const pose = new Float32Array(SIZE);
const share = (v, lo, hi) => clamp01((v - lo) / (hi - lo));

/** Ratings from 0 to 1, read off a driver's own build and mixed with what only they are good at. */
export function ratingsOf(d, height) {
  const { seed } = styleOf(d), knack = (n) => (seed * n * 97) % 1;
  const quick = share(d.pace, 0.7, 1.55), bulk = share(d.width, 0.68, 1.56), tall = share(height, 1.94, 2.36);
  return { quick, bulk, tall, touch: 0.3 + 0.7 * knack(1.7), hands: 0.35 * quick + 0.65 * knack(2.9),
    arm: 0.45 * bulk + 0.55 * knack(4.3), eye: 0.25 + 0.75 * knack(5.9) };
}

export function createMan(f, index, sport) {
  const d = suit(f.def.id, Boolean(f.variant)), { height } = f.driver, skill = ratingsOf(d, height);
  f.athlete = { sport, stance: 'stand', move: '', at: 0, rate: 1, place: '', beat: 0, lefty: styleOf(d).lefty,
    bat: false, mitt: false, hold: false, free: false, shared: true };
  const leg = 0.87 * d.legs;
  return { f, index, team: index % 2, slot: index >> 1, id: f.def.id, alt: Boolean(f.variant), body: f.body,
    athlete: f.athlete, lefty: f.athlete.lefty, skill, height, reach: height * 1.24, hop: 0.35 + 0.6 * leg,
    top: 6 + 2.3 * skill.quick - 0.5 * skill.bulk, radius: 0.24 + 0.12 * d.width, weight: 0.6 + d.width,
    clip: null, clock: 0, was: 0, glide: null, lift: 0, wishX: 0, wishZ: 0, pace: 0, face: f.yaw, down: false,
    slowUntil: 0, thinkAt: 0, plan: '', spot: null, idleAt: 0, name: d.name, done: {}, party: '',
    restUntil: 0 };
}

/** Where to go: a direction of any length, and how fast in metres a second. */
export function steer(man, x, z, pace) {
  const far = Math.hypot(x, z);
  man.wishX = far > 1e-4 ? x / far : 0;
  man.wishZ = far > 1e-4 ? z / far : 0;
  man.pace = far > 1e-4 ? pace : 0;
}
/** Runs to a spot, slowing for it, and returns how far away it still is. */
export function runTo(man, spot, pace = man.top) {
  const x = spot.x - man.body.x, z = spot.z - man.body.z, far = Math.hypot(x, z);
  steer(man, x, z, far < 0.12 ? 0 : Math.min(pace, far * 3.4));
  return far;
}
export const gapTo = (man, p) => Math.hypot(p.x - man.body.x, p.z - man.body.z);
export const lookAt = (man, p) => { man.face = yawOf(p.x - man.body.x, p.z - man.body.z); };
export const speedOf = (man) => Math.hypot(man.body.vx, man.body.vz);
/** Metres ahead of (positive) or behind a man, and to his left, for a point on the ground. */
export function aheadOf(man, p) {
  const sin = Math.sin(man.f.yaw), cos = Math.cos(man.f.yaw), x = p.x - man.body.x, z = p.z - man.body.z;
  return { ahead: x * sin + z * cos, left: x * cos - z * sin };
}

/** Nobody does a move the same way twice running, and everybody starts somewhere else in the list. */
function wayOf(man, name) {
  const all = waysOf(name);
  if (!all) return name;
  man.done[name] = (man.done[name] ?? man.index * 2 + name.length) + 1;
  return all[man.done[name] % all.length];
}

/**
 * Starts a move. `face` turns the man at once, `free` leaves his legs to run underneath, `hold` keeps the last pose and
 * `to` is where the move's own travel should have brought him after `by` seconds of it. `from` skips its beginning.
 */
export function play(man, name, now, { rate = 1, face, free = false, hold = false, to = null, by = 0, from = 0 } = {}) {
  const clip = clipOf(man.id, name, man.alt), a = man.athlete;
  Object.assign(a, { move: name, way: wayOf(man, name), at: now - from / rate, rate, hold, free, idle: false,
    until: undefined });
  Object.assign(man, { clip, clock: from, was: from ? from - 1e-4 : -1, glide: null,
    down: Boolean(clip.ends) || /^getUp/.test(name) });
  if (face !== undefined) man.face = man.f.yaw = face;
  if (to) man.glide = { x: man.body.x, z: man.body.z, to, by, total: travel(clip, by) };
  return clip;
}
export function stop(man) {
  Object.assign(man.athlete, { move: '', way: '', rate: 1, hold: false, free: false, until: undefined });
  Object.assign(man, { clip: null, clock: 0, was: 0, glide: null, down: false, lift: 0 });
}
/** Nothing else can be started while this is true. Waiting poses can always be left. */
export const busy = (man) => Boolean(man.clip) && !man.clip.loop && !man.athlete.idle;
export const doing = (man, ...names) => names.includes(man.athlete.move);
/** Did the move just get to `time` seconds? */
export const crossed = (man, time) => Boolean(man.clip) && man.was < time && man.clock >= time;
/** A gesture that is dropped as soon as there is something to do. */
export function gesture(man, name, now, options) {
  if (busy(man) || doing(man, name)) return;
  play(man, name, now, options);
  man.athlete.idle = true;
}

function travel(clip, until) {
  let far = 0;
  for (let t = 0; t < until; t += 1 / 60) far += Math.max(0, sampleClip(clip, t, pose)[AT.go]) / 60;
  return far;
}

/** On with whatever move somebody is in the middle of, to its end or to the moment it waits for. */
export function advance(man, now, dt) {
  const { athlete: a } = man;
  man.was = man.clock;
  if (man.clip) {
    man.clock = Math.min(a.until ?? Infinity, man.clock + dt * a.rate);
    if (a.idle && man.pace > 0.4) stop(man);
    else if (!man.clip.loop && man.clock >= man.clip.length && !a.hold) {
      const { ends } = man.clip;
      if (ends) play(man, ends === 'prone' ? 'getUp' : 'getUpBack', now);
      else stop(man);
    }
  }
  if (!man.clip) a.idle = false;
}

export function tickMan(man, now, dt) {
  const { f, body: b, athlete: a } = man;
  rememberPrevious(f);
  advance(man, now, dt);
  const slow = now < man.slowUntil ? 0.35 : 1;
  let x = man.wishX * man.pace * slow, z = man.wishZ * man.pace * slow, k = damp(speedOf(man) > man.pace ? 7 : 5.2, dt);
  man.lift = 0;
  const { clip } = man;
  if (clip && !(clip.upper || a.free) && !a.idle) {
    const yaw = f.yaw, p = sampleClip(clip, man.clock, pose);
    const go = p[AT.go] * a.rate, slip = p[AT.slip] * a.rate * (man.lefty ? -1 : 1);
    x = Math.sin(yaw) * go + Math.cos(yaw) * slip;
    z = Math.cos(yaw) * go - Math.sin(yaw) * slip;
    man.lift = Math.max(0, p[AT.rise]) * man.hop;
    k = damp(9, dt);
    if (man.glide) return ride(man, now, dt);
  }
  b.vx += (x - b.vx) * k;
  b.vz += (z - b.vz) * k;
  b.x += b.vx * dt;
  b.z += b.vz * dt;
  const turn = clip && !(clip.upper || a.free) && !a.idle ? 3 : 11;
  f.yaw = turnToward(f.yaw, man.face, Math.min(Math.abs(wrapAngle(man.face - f.yaw)) * damp(turn * 1.6, dt) * 1.5,
    turn * dt));
}

/** The travel of a move, stretched or shortened so it arrives exactly where it was meant to. */
function ride(man, now, dt) {
  const { glide, body: b, clip, f } = man, u = Math.min(man.clock, glide.by);
  glide.gone = (glide.gone ?? 0) + (man.clock <= glide.by ? Math.max(0, pose[AT.go]) * dt * man.athlete.rate : 0);
  const done = man.clock >= glide.by ? 1 : glide.total > 0.3 ? clamp01(glide.gone / glide.total) : u / glide.by;
  const x = lerp(glide.x, glide.to.x, done), z = lerp(glide.z, glide.to.z, done);
  b.vx = (x - b.x) / dt;
  b.vz = (z - b.z) / dt;
  b.x = x;
  b.z = z;
  if (man.clock >= glide.by) {
    man.glide = null;
    b.vx *= 0.3;
    b.vz *= 0.3;
  }
  f.yaw = turnToward(f.yaw, man.face, 9 * dt);
  return clip;
}

/** Bodies take up room. Heavier ones give less of it, and nobody trips over somebody on the ground. */
export function separate(men) {
  for (let i = 0; i < men.length; i++) for (let j = i + 1; j < men.length; j++) {
    const a = men[i], b = men[j];
    if (a.down || b.down || a.ghost || b.ghost) continue;
    const x = b.body.x - a.body.x, z = b.body.z - a.body.z, far = Math.hypot(x, z) || 0.01;
    const over = a.radius + b.radius - far;
    if (over <= 0) continue;
    const give = b.weight / (a.weight + b.weight) * (a.firm ? 0.2 : 1);
    a.body.x -= (x / far) * over * give;
    a.body.z -= (z / far) * over * give;
    b.body.x += (x / far) * over * (1 - give);
    b.body.z += (z / far) * over * (1 - give);
  }
}

export function nearest(men, p, ok = () => true) {
  let best = null, least = Infinity;
  for (const man of men) {
    const far = gapTo(man, p);
    if (far < least && ok(man)) [best, least] = [man, far];
  }
  return best;
}
