import {scriptedContact} from './armor-contact.js';
import { formLock } from '../modes/state.js';
// Finishers: the end of somebody who is nearly dead anyway, in five beats and in each fighter's own way. Whoever does
// it can still be hit, which sets the other one free.
import { allied } from '../core/teams.js';
import { DUMMY } from '../config/dummies.js';
import { executionOf, FINISH } from '../config/finish.js';
import { routeFor } from '../config/encores.js';
import { CAR } from '../core/fighter.js';
import { castSegment } from '../physics/queries.js';
import { tear } from './loss.js';
import { ACT, isHeld, wasPressed } from '../core/input/actions.js';
import { yawOf } from '../core/maths.js';
import { slowTo } from '../core/slow.js';
import { moveBody } from '../physics/body.js';
import { isHolding } from './grip.js';
import { tieUp, untie } from './tie.js';

const NEVER = -100;

const weak = (t) => (t.isDummy ? t.armor <= DUMMY.armor * FINISH.share
  : t.gasp.on || t.armor <= t.def.armor * FINISH.share);

const able = (f) => !f.tactic?.on && f.state === 'ok' && !f.tie.kind && !f.super.on && !f.climb.active
  && !f.swing.kind && !f.gear.on && !f.hold.target && !isHolding(f);

/** The nearest fighter this one could finish right now, or null. */
export function findVictim(f, world) {
  if (world.bout?.rule === 'race' || !able(f)) return null;
  let best = null;
  let bestGap = FINISH.reach;
  for (const t of world.targets) {
    if (allied(world, t, f) || formLock(world,t) === 'car') continue;
    if (world.encounter?.boss === t || t === f || !weak(t) || !t.canBeHit() || t.tie.kind) continue;
    const gap = Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z);
    if (gap >= bestGap || Math.abs(t.body.y - f.body.y) > FINISH.high) continue;
    if (!t.isDummy && (world.time < t.hurt.safe || world.time < t.evade.safe)) continue;
    const { x, y, z } = f.body;
    if (castSegment(world.colliders, x, y + 1.4, z, t.body.x, t.body.y + 1.4, t.body.z) < 1) continue;
    if(scriptedContact(world,f,t,{volume:'finisher'})===null)continue;
    best = t;
    bestGap = gap;
  }
  return best;
}

const lengthOf = ({ blows }) => blows[blows.length - 1] + 0.02;

function start(f, t, world, steer) {
  const cut = routeFor(f, t, steer);
  const time = lengthOf(cut ?? executionOf(f));
  f.halt();
  f.hitstop = 0;
  t.beHeld(f, time);
  if (!t.isDummy) {
    // The one time control may be gone for longer than usual.
    Object.assign(t.hurt, { time: time + 1, since: world.time + 1 });
  }
  tieUp(f, t, 'finish', time, { step: 0, cut }, world);
  f.yaw = yawOf(t.body.x - f.body.x || 0.01, t.body.z - f.body.z);
  t.yaw = f.yaw + (cut && f.form !== CAR ? 0 : Math.PI);
  f.combo.name = executionOf(f).name ?? 'Finisher';
  world.events.emit('finish', { by: f, target: t });
}

/**
 * Notes who could be finished, and does it when asked: with its own button, or by holding heavy. A heavy press that
 * is let go of early is still a heavy attack, only a moment later.
 */
export function pressFinisher(f, cmd, world) {
  const { finish } = f;
  const t = findVictim(f, world);
  finish.target = t;
  const button = f.form === CAR ? ACT.fire : ACT.heavy;
  if (t && (f.form !== CAR || cmd.padFire) && wasPressed(cmd, button) && !wasPressed(cmd, ACT.carMove)) {
    finish.button = button;
    finish.since = world.time;
    cmd.pressed &= ~button;
  }
  if (finish.button !== button) finish.since = NEVER;
  const waiting = finish.since > NEVER;
  if (t && (wasPressed(cmd, ACT.finisher) || (waiting && isHeld(cmd, button)
    && world.time - finish.since >= FINISH.hold))) {
    finish.since = NEVER;
    start(f, t, world, cmd.moveX);
  } else if (waiting && (!t || !isHeld(cmd, button))) {
    finish.since = NEVER;
    cmd.pressed |= button;
  }
}

/** Hellblock's last punch goes in at the front and out at the back, with the engine ahead of it. */
function tearOut(f, { x, y, z }, world) {
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const engine = world.props.spawn('engine', x + sin * 1.6, y + 2.2, z + cos * 1.6, 0, 0, 0);
  if (engine) world.props.send(engine, 'thrown', sin * FINISH.engine[0], FINISH.engine[1], cos * FINISH.engine[0], f);
}

function endIt(f, t, way, world) {
  untie(f);
  f.finish.doneAt = world.time;
  if (!t.isDummy) t.finish.doneAt = world.time;
  if (t.isDummy) {
    t.takeHit({ from: f, damage: DUMMY.armor, vx: 0, vy: 0, vz: 0, heavy: true, stop: 0, time: world.time });
  } else t.wreck(f, way);
  if (way === 'apart') tearOut(f, t.body, world);
  if (f === world.hero || t === world.hero) slowTo(world, 0.22, 0.42);
}

/** Runs the whole thing from the side of whoever is giving it. */
export function runFinisher(f, dt, world) {
  const t = f.tie.with;
  const b = f.body;
  const { blows, place, way } = executionOf(f);
  const since = world.time - f.tie.at;
  b.vx = 0;
  b.vz = 0;
  b.vy = b.grounded ? 0 : b.vy - 30 * dt;
  b.yaw = f.yaw;
  moveBody(world.colliders, b, dt);
  const near = Math.min(1, dt * 14);
  const [apart, up, side = 0] = place[Math.min(f.tie.step, place.length - 1)];
  const dx = Math.sin(f.yaw), dz = Math.cos(f.yaw);
  const range = apart + (t.form === CAR && f.form === CAR ? 0.95 : 0);
  const [x, z] = [b.x + dx * range + dz * side, b.z + dz * range - dx * side];
  const cut = f.tie.cut;
  if (cut) {
    const spin = cut.route === 'sweep' || cut.route === 'twist';
    const turn = spin ? Math.PI * 0.5 : 0.21;
    const base = f.yaw + (f.form === CAR ? Math.PI : 0);
    t.yaw += (base + cut.hand * turn * f.tie.step - t.yaw) * near;
  }
  t.body.x += (x - t.body.x) * near;
  t.body.y += (b.y + up - t.body.y) * near;
  t.body.z += (z - t.body.z) * near;
  if (since < blows[f.tie.step]) return;
  f.tie.step += 1;
  const last = f.tie.step === blows.length;
  t.tie.step = f.tie.step;
  if(scriptedContact(world,f,t,{volume:'finisher'})===null){
    if(last)untie(f);
    return;
  }
  t.tie.struckAt = world.time;
  if (cut && !t.isDummy && f.tie.step === 3) {
    const part = t.form === CAR ? 'wheel' : 'arm';
    if (!t.loss[part]) tear(t, part, { from: f, vx: dz * cut.hand * 12, vz: -dx * cut.hand * 12 }, world);
  }
  world.events.emit('finishBlow', { by: f, target: t, step: f.tie.step - 1, last });
  if (last) endIt(f, t, way, world);
}
