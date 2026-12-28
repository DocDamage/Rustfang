import {scriptedContact} from './armor-contact.js';
import { formLock } from '../modes/state.js';
import { allied } from '../core/teams.js';
// Two heavy blows that meet lock both fighters together. A signal comes, and whoever answers it better with a heavy
// press wins. Boosted cars that meet head-on rear up into robots and do the same.
import { CLASH } from '../config/clash.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { BOT, CAR, shapeBody } from '../core/fighter.js';
import { clamp, yawOf } from '../core/maths.js';
import { moveBody } from '../physics/body.js';
import { castSegment } from '../physics/queries.js';
import { noteThrow } from './chase.js';
import { scoreHit } from './damage.js';
import { isHolding } from './grip.js';
import { tieUp, untie } from './tie.js';

const NEVER = -100;

const rested = (a, b, now) => now >= a.clash.free && now >= b.clash.free
  && now - (a.clash.met.get(b) ?? NEVER) > CLASH.rest;

const able = (f) => f.alive && f.state === 'ok' && !f.tie.kind && !f.super.on && !f.climb.active && !f.swing.kind
  && !f.hold.target && !isHolding(f);

/** True while a heavy blow is landing, or will within a moment. */
function swinging(f) {
  const { move, phase, time, holding } = f.attack;
  if (!move?.heavy || move.endsOnLanding || holding) return false;
  return phase === 'active' || (phase === 'startup' && move.startup - time <= CLASH.window);
}

/** `a` is about to land `spec` on `t`. True when `t` has a heavy blow of its own coming the other way. */
export function blowsMeet(a, t, spec, world) {
  if (spec.shot || !spec.heavy || !a.clash || !t.clash || a.form !== BOT || t.form !== BOT) return false;
  if (a.attack.phase !== 'active' || !swinging(a) || !swinging(t)) return false;
  if (!able(a) || !able(t) || !rested(a, t, world.time)) return false;
  const dx = a.body.x - t.body.x;
  const dz = a.body.z - t.body.z;
  const gap = Math.hypot(dx, dz) || 1;
  if (gap > CLASH.reach || Math.abs(a.body.y - t.body.y) > 3) return false;
  return (dx * Math.sin(t.yaw) + dz * Math.cos(t.yaw)) / gap > 0.4;
}

/** Two boosted cars, nose to nose. */
export function carsMeet(a, t, world) {
  if (allied(world, a, t) || formLock(world,a) || formLock(world,t)) return false;
  if (world.bout?.rule === 'car' || world.bout?.rule === 'race') return false;
  if (!a.clash || !t.clash || t.form !== CAR || !a.car.boosting || !t.car.boosting) return false;
  if (!able(a) || !able(t) || !rested(a, t, world.time)) return false;
  return Math.sin(a.yaw) * Math.sin(t.yaw) + Math.cos(a.yaw) * Math.cos(t.yaw) < CLASH.headOn;
}

export function startClash(a, b, world) {
  const wheels = a.form === CAR;
  const [p, q] = [a.body, b.body];
  const middle = { x: (p.x + q.x) / 2, y: Math.max(p.y, q.y), z: (p.z + q.z) / 2 };
  const yaw = yawOf(q.x - p.x || 0.01, q.z - p.z);
  for (const f of [a, b]) {
    f.halt();
    f.hitstop = 0;
    Object.assign(f.combo, { hits: 0, damage: 0, timer: 0 }); // what comes of this is a combo of its own
    f.yaw = f === a ? yaw : yaw + Math.PI;
    f.clash.free = world.time + CLASH.calm;
    if (!wheels) continue;
    f.form = BOT;
    f.car.boosting = false;
    f.marks.flip = world.time;
    shapeBody(f);
  }
  a.clash.met.set(b, world.time);
  b.clash.met.set(a, world.time);
  const cue = world.time + world.rng.range(...CLASH.cue);
  tieUp(a, b, 'clash', cue - world.time + CLASH.answer, { cue, press: 0, early: false, middle, wheels }, world);
  world.events.emit('clash', { by: a, target: b, wheels, x: middle.x, y: middle.y + 2.4, z: middle.z });
}

/** Notes the heavy press. Runs even while frozen on impact, so no press is ever lost. */
export function strain(f, cmd, world) {
  const { tie } = f;
  const pressed = wasPressed(cmd, ACT.heavy) || wasPressed(cmd, ACT.light);
  if (pressed && !tie.press) {
    if (world.time < tie.cue) tie.early = true;
    else tie.press = world.time;
  }
  if (!tie.lead) return;
  if (!tie.called && world.time >= tie.cue) {
    tie.called = true;
    world.events.emit('clashCue', { by: f, target: tie.with });
  }
  judge(f, tie.with, world);
}

const scoreOf = ({ press, early, cue }) => (press ? press - cue + (early ? CLASH.early : 0) : Infinity);

/** Settles it as soon as nobody can change the outcome any more. */
function judge(a, b, world) {
  const { tie } = a;
  if (world.time < tie.cue) return;
  const [one, two] = [scoreOf(a.tie), scoreOf(b.tie)];
  const best = Math.min(one, two);
  const slower = one < two ? b : a;
  const hope = world.time - tie.cue + (slower.tie.early ? CLASH.early : 0); // the best the slower one can still do
  const settled = (one < Infinity && two < Infinity) || hope - best > CLASH.even;
  if (!settled && world.time < tie.until) return;
  if (best === Infinity || Math.abs(one - two) <= CLASH.even) drawn(a, b, world);
  else won(one < two ? a : b, slower, world);
}

/** Everything since the two locked together counts toward the time a fighter can be out of control. */
function sinceLock(f, at, world) {
  f.hurt.since = at;
  f.hurt.last = world.time;
}

function drawn(a, b, world) {
  const { at, middle } = a.tie;
  untie(a);
  for (const [f, by] of [[a, b], [b, a]]) {
    const [x, z] = [-Math.sin(f.yaw), -Math.cos(f.yaw)];
    sinceLock(f, at, world);
    f.takeHit({ from: by, damage: 0, vx: x * CLASH.part[0], vy: CLASH.part[1], vz: z * CLASH.part[0], heavy: true,
      stop: CLASH.stop, time: world.time, down: 0.1 });
  }
  world.events.emit('clashEnd', { by: null, target: null, x: middle.x, y: middle.y + 2.4, z: middle.z });
}

/** The way to throw somebody so that there is a wall to go through: straight back if there is none. */
function towardWall(f, x, z, world) {
  const b = f.body;
  let best = Infinity;
  let way = [x, z];
  for (let i = -4; i <= 4; i++) {
    const turn = (i / 4) * CLASH.turn;
    const dx = x * Math.cos(turn) + z * Math.sin(turn);
    const dz = z * Math.cos(turn) - x * Math.sin(turn);
    const t = castSegment(world.colliders, b.x, b.y + 2, b.z, b.x + dx * CLASH.walls, b.y + 2.6,
      b.z + dz * CLASH.walls);
    const cost = t * CLASH.walls + Math.abs(turn) * 5;
    if (t >= 1 || cost >= best) continue;
    best = cost;
    way = [dx, dz];
  }
  return way;
}

function won(winner, loser, world) {
  const { at, middle } = winner.tie;
  untie(winner);
  if(scriptedContact(world,winner,loser,{volume:'clash'})===null)return;
  const [x, z] = towardWall(loser, Math.sin(winner.yaw), Math.cos(winner.yaw), world);
  const { dealt } = scoreHit(winner, CLASH.harm, world.time);
  winner.combo.name = 'Clash';
  winner.hitstop = CLASH.stop;
  winner.clash.wonAt = world.time;
  winner.attack.string = '';
  sinceLock(loser, at, world);
  loser.takeHit({ from: winner, damage: dealt, vx: x * CLASH.knock[0], vy: CLASH.knock[1], vz: z * CLASH.knock[0],
    heavy: true, stop: CLASH.stop, time: world.time });
  if (loser.state === 'air') noteThrow(winner, loser, world.time);
  const { x: mx, y, z: mz } = middle;
  world.events.emit('hit', { attacker: winner, target: loser, damage: dealt, heavy: true, perfect: false, open: false,
    stop: CLASH.stop, shot: false, quiet: true, x: mx, y: y + 2.4, z: mz, dirX: x, dirZ: z, up: CLASH.knock[1] });
  world.events.emit('clashEnd', { by: winner, target: loser, x: mx, y: y + 2.4, z: mz });
}

/** Holds a straining fighter in its place, wherever the two met, up in the air included. */
export function holdClash(f, dt, world) {
  const b = f.body;
  const { middle } = f.tie;
  const half = CLASH.apart / 2;
  const ease = (from, to) => clamp((to - from) * 14, -30, 30);
  b.vx = ease(b.x, middle.x - Math.sin(f.yaw) * half);
  b.vz = ease(b.z, middle.z - Math.cos(f.yaw) * half);
  b.vy = b.grounded ? 0 : ease(b.y, middle.y);
  b.yaw = f.yaw;
  moveBody(world.colliders, b, dt);
}
