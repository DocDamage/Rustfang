// The attack button of a car. The stick picks the move, and each one has a warning, a strike and a pause.
import { CAR_MOVES, CAR_SPECS, STICK } from '../config/car-moves.js';
import { DRIVE } from '../config/drive.js';
import { CAR } from '../core/fighter.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { brake } from './common.js';
import { TACTICS } from './registry.js';

/** Which of its moves a car would make now, or undefined. */
export function chooseMove(f, { moveX, moveY }) {
  const set = CAR_MOVES[f.def.id];
  if (!set) return undefined;
  if (!f.body.grounded || f.jump.charging) return set.air;
  if (Math.abs(moveX) > STICK.side && Math.abs(moveY) < STICK.straight) return set.side;
  if (moveY > STICK.ahead) return set.ahead;
  return moveY < -STICK.ahead ? set.back : set.neutral;
}

export const mayMove = (f, now) => f.form === CAR && f.state === 'ok' && !f.super.on && !f.tie.kind && !f.tactic.on
  && f.evade.time <= 0 && now >= f.tactic.free;

/** Answers the button. */
export function pressCarMove(f, cmd, world) {
  if (f.tactic.on && (f.form !== CAR || f.state !== 'ok' || f.super.on)) stopCarMove(f);
  if (!wasPressed(cmd, ACT.light | ACT.carMove) || !CAR_MOVES[f.def.id] || f.form !== CAR) return;
  cmd.held &= ~ACT.fire; // on a controller the two share a button
  cmd.pressed &= ~ACT.fire;
  if (!mayMove(f, world.time)) return;
  const spec = chooseMove(f, cmd);
  Object.assign(f.tactic, { on: spec.id, phase: 'wind', time: spec.wind, hits: [], met: false, target: null,
    way: Math.sign(cmd.moveX) || 1, speed: 0, free: world.time + spec.wait });
  f.turret = null;
  f.jump.charging = false;
  f.car.boosting = false;
  TACTICS[spec.id].start?.(f, spec, world);
  world.events.emit('carMove', { by: f, id: spec.id, name: spec.name });
}

export function stopCarMove(f) {
  Object.assign(f.tactic, { on: '', phase: '' });
  f.car.jack = 0;
}

function rest(f, spec, world) {
  const s = f.tactic;
  const met = s.met || s.hits.length > 0;
  Object.assign(s, { phase: 'rest', time: met ? spec.rest : spec.miss });
  f.car.jack = 0;
  if (!met && spec.miss > spec.rest) {
    f.openUntil = world.time + spec.miss;
    world.events.emit('carWhiff', { by: f, id: spec.id });
  }
}

/** Drives the body while a move runs. Returns true when it did. */
export function runCarMove(f, cmd, dt, world) {
  const s = f.tactic;
  if (!s.on || f.state !== 'ok') return false;
  const spec = CAR_SPECS[s.on];
  const move = TACTICS[s.on];
  s.time -= dt;
  if (s.phase === 'wind') {
    if (move.wind) move.wind(f, spec, dt, world, cmd);
    else brake(f);
    if (s.time <= 0) {
      Object.assign(s, { phase: 'go', time: spec.time });
      move.go?.(f, spec, world, cmd);
      world.events.emit('carMoveGo', { by: f, id: s.on });
    }
  } else if (s.phase === 'go') {
    if (move.run?.(f, spec, dt, world, cmd) || s.time <= 0) rest(f, spec, world);
  } else {
    brake(f, 0.93);
    if (s.time <= 0) stopCarMove(f);
  }
  if (!f.body.grounded) f.body.vy -= DRIVE.gravity * dt;
  return true;
}
