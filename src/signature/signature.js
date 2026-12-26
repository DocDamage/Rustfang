// The signature button, in both forms. A part has a warning (wind), does its thing (go), and pays for it (rest).
//   Hooks of a part, one set for `robot` and one for `car`, all of them optional and all handed the fighter first:
//     start(f, spec, world, cmd)        when the button is pressed
//     wind(f, spec, dt, world, cmd)     every tick of the warning. Without it the body slows down
//     go(f, spec, world, cmd)           once, when the warning is over
//     run(f, spec, dt, world, cmd)      every tick after that, until it returns true or its time is up
//     met(f, hit, spec, world)          a blow is about to land. Returns 'parried' or 'blocked' to turn it aside
//     over(f, spec, world)              once, as the pause begins
//     rest(f, spec, dt, world, cmd)     every tick of the pause
//     land(f, spec, world)              touched the ground meanwhile
//     stop(f, spec, world)              it is over, finished or broken off. Undo here whatever was changed
import { signOf } from '../config/signature.js';
import { DRIVE } from '../config/drive.js';
import { ROBOT } from '../config/robot.js';
import { TURBO } from '../config/turbo.js';
import { CAR } from '../core/fighter.js';
import { ACT, createCommand, wasPressed } from '../core/input/actions.js';
import { isHolding } from '../combat/grip.js';
import { spendTurbo } from '../core/turbo.js';
import { condition } from './resources.js';
import { brake } from './common.js';
import { SIGN_ACTS } from './registry.js';
import { clearSign, stopSignature, turnTo } from './state.js';

const LEFT_ALONE = ACT.signature | ACT.horn | ACT.board | ACT.pause;
const quiet = createCommand();

/** The part that does something for this fighter, or undefined. */
export const activeSign = (f) => signOf(f.def.id, f.signed);

/** Why the button would do nothing now, or '' when it would work. */
export function signBlock(f, now) {
  const part = activeSign(f);
  if (!part) return 'none';
  if (f.loss.sign[f.signed]) return 'lost';
  if (f.sign.on || f.state !== 'ok' || f.super.on || f.tie.kind || f.tactic.on || f.evade.time > 0) return 'busy';
  if (f.climb.active || f.swing.kind || f.gear.on || f.hold.target || isHolding(f) ) return 'busy';
  if (!f.body.grounded && !part[f.form].air) return 'busy';
  if (f.attack.move || f.dash.time > 0 || f.gasp.on) return 'busy';
  const need = condition(f, part.id, now);
  if (need) return need;
  if (now < f.sign.free) return 'rest';
  return f.turbo.value < Math.min(TURBO.max, part[f.form].turbo) ? 'turbo' : '';
}

/** Answers the button. */
export function pressSignature(f, cmd, world) {
  const s = f.sign;
  if (s.on && (s.form !== f.form || f.state !== 'ok' || !f.alive)) stopSignature(f, world);
  if (!wasPressed(cmd, ACT.signature) || s.on) return;
  const why = signBlock(f, world.time);
  if (why) {
    if (why !== 'none') world.events.emit('notReady', { f, meter: 'signature', why });
    return;
  }
  const part = activeSign(f);
  const spec = part[f.form];
  if (part.id === 'lattice' && Math.abs(cmd.moveX) < 0.55) {
    world.events.emit('notReady', { f, meter: 'signature', why: 'Steer hard' });
    return;
  }
  if (spec.turbo && !spendTurbo(f, spec.turbo)) return;
  clearSign(s);
  Object.assign(s, { on: part.id, form: f.form, act: SIGN_ACTS[part.id][f.form], spec, out: 1,
    way: Math.sign(cmd.moveX), free: world.time + spec.wait });
  f.attack.queue.length = 0;
  f.jump.charging = false;
  f.slide.on = false;
  f.car.boosting = false;
  s.act.start?.(f, spec, world, cmd);
  turnTo(f, 'wind', spec.wind, world);
}

/** What a fighter may still do meanwhile: steer, aim, and change shape while the warning lasts. */
export function whileSigning(f, order) {
  const { on, phase, spec } = f.sign;
  if (!on) return order;
  const free = (spec.flips ?? 'wind').includes(phase) ? LEFT_ALONE | ACT.transform : LEFT_ALONE;
  Object.assign(quiet, order);
  for (const which of ['held', 'pressed', 'released']) quiet[which] &= free;
  return quiet;
}

function toRest(f, spec, world) {
  const s = f.sign;
  s.braces = 0;
  s.out = 0;
  s.act.over?.(f, spec, world);
  const { rest, miss } = s.met ? { rest: spec.rest, miss: 0 } : spec;
  if (miss > rest) f.openUntil = world.time + miss;
  turnTo(f, 'rest', Math.max(rest, miss), world);
}

/** Drives the body while a part is at work. Returns true when it did. */
export function runSignature(f, cmd, dt, world) {
  const s = f.sign;
  if (!s.on || f.state !== 'ok') return false;
  const { act, spec } = s;
  const { grounded } = f.body;
  s.time -= dt;
  if (s.phase === 'wind') {
    if (act.wind) act.wind(f, spec, dt, world, cmd);
    else brake(f);
    if (s.on && s.time <= 0) {
      turnTo(f, 'go', spec.time, world);
      act.go?.(f, spec, world, cmd);
    }
  } else if (s.phase === 'go') {
    const done = act.run?.(f, spec, dt, world, cmd);
    if (s.on && s.phase === 'go' && (done || s.time <= 0)) toRest(f, spec, world);
  } else {
    if (act.rest) act.rest(f, spec, dt, world, cmd);
    else brake(f);
    if (s.phase === 'rest' && s.time <= 0) stopSignature(f, world);
  }
  if (!grounded) f.body.vy -= (f.form === CAR ? DRIVE.gravity : ROBOT.gravity) * dt;
  return true;
}

/** Called when somebody comes down in the middle of it. */
export const landSignature = (f, world) => f.sign.act?.land?.(f, f.sign.spec, world);
