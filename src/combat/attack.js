import { armedMove } from '../drivers/kit.js';
// Runs the current move: wind-up, strike, follow-through, and the next press in the string.
import { cadence } from './weight.js';
import { COMBAT } from '../config/combat.js';
import { ACT, isHeld, wasPressed } from '../core/input/actions.js';
import { clamp01 } from '../core/maths.js';
import { dashOnWall } from '../robots/climb.js';
import { startDash } from '../robots/locomotion.js';
import { readWish } from '../robots/steering.js';
import { mayChase, startChase } from './chase.js';
import { moveById, nextMove, stringAfterDash, stringAfterJump } from './combo-book.js';
import { heldMove, isHolding } from './grip.js';
import { strikeSphere } from './hits.js';
import { releaseHold } from './hold.js';
import { aimMove, lunge, settle } from './lunge.js';
import { asThrown } from './maimed.js';

/** Collects presses even during hit-stop, so fast fingers never lose an input. */
export function queueAttacks(f, cmd, now) {
  const a = f.attack;
  const push = (key) => {
    if (a.queue.length < COMBAT.queueSize) a.queue.push(key);
    a.bufferedAt = now;
  };
  if (wasPressed(cmd, ACT.light)) push('L');
  if (wasPressed(cmd, ACT.heavy)) push('H');
  // With no move running, a press that cannot be used soon is dropped.
  if (!a.move && a.queue.length && now - a.bufferedAt > COMBAT.buffer) a.queue.length = 0;
}

export function cancelAttack(f, keepString = false) {
  const a = f.attack;
  a.move = null;
  a.phase = 'none';
  a.holding = false;
  a.queue.length = 0;
  if (!keepString) a.string = '';
}

/** A jump ends whatever was running. The odd string goes on in the air. */
export function jumpOut(f, now) {
  const a = f.attack;
  const string = stringAfterJump(f, a.move || now < a.stringUntil ? a.string : '');
  cancelAttack(f);
  if (!string) return;
  a.string = string;
  a.stringUntil = now + COMBAT.jumpTimeout;
}

/**
 * Dashes, keeping strings such as H, dash, H alive. Pressed during a wind-up, the dash waits for the
 * blow to land, so quick fingers do not throw the hit away.
 */
export function pressDash(f, cmd, world) {
  const a = f.attack;
  if (a.move && a.phase === 'startup' && !a.holding) {
    if (a.queue.length < COMBAT.queueSize) a.queue.push('D');
    return;
  }
  dashNow(f, cmd, world);
}

function dashNow(f, cmd, world) {
  const a = f.attack;
  const gone = mayChase(f, world) ? startChase(f, world)
    : f.climb.active ? dashOnWall(f, cmd, world) : startDash(f, cmd, world);
  if (!gone) return;
  const alive = a.move || world.time < a.stringUntil;
  const string = stringAfterDash(f, alive ? a.string : '');
  const waiting = a.queue.slice();
  cancelAttack(f);
  a.queue.push(...waiting);
  a.string = string;
  a.stringUntil = world.time + COMBAT.stringTimeout;
  a.bufferedAt = world.time;
}

/** Lands a blow that a flip interrupts, so the string still counts in full. */
export function finishEarly(f, world) {
  const a = f.attack;
  if (!a.move || a.phase !== 'startup' || a.holding || a.move.endsOnLanding) return;
  strike(f, world);
}

/** `chosen` is what was asked for. With an arm missing it may be done some other way. */
export function startMove(f, chosen, cmd, world) {
  const a = f.attack;
  const move = armedMove(asThrown(f, chosen),f.driver);
  if (f.hold.target && move.id !== 'hoodSmash') releaseHold(f);
  a.move = move;
  a.last = move;
  a.startedAt = world.time;
  a.time = 0;
  a.phase = 'startup';
  a.string = move.input;
  a.hits = [];
  a.power = 1;
  a.landed = false;
  a.holding = false;
  f.dash.time = 0;
  aimMove(f, cmd, world);
  f.combo.log = f.combo.timer > 0 || move.input.length > 1 ? move.input : move.input.slice(-1);
  f.combo.name = move.label;
  move.onStart?.(f, world);
  world.events.emit('swing', { by: f, move });
}

function strike(f, world) {
  const a = f.attack;
  const { move } = a;
  if (move.ownHits) {
    if (!a.landed) move.onStrike(f, world);
    a.landed = true;
    return;
  }
  if (move.endsOnLanding) return;
  const x = f.body.x + a.dirX * move.reach;
  const z = f.body.z + a.dirZ * move.reach;
  if (strikeSphere(world, f, a.hits, move, x, f.body.y + (f.driver?1.1:2.2), z, move.radius, a.power)) a.landed = true;
}

function place(f) {
  if (f.climb.active) return 'wall';
  return f.body.grounded ? 'ground' : 'air';
}

function startQueued(f, cmd, world) {
  const a = f.attack;
  const key = a.queue.shift();
  a.bufferedAt = world.time;
  if (key === 'D') {
    dashNow(f, cmd, world);
    return;
  }
  if (isHolding(f)) startMove(f, moveById(f, heldMove(f, key)), cmd, world);
  else if (f.hold.target && key === 'H') startMove(f, moveById(f, 'hoodSmash'), cmd, world);
  else {
    const waited = a.last ? world.time - a.startedAt - a.last.chain : 0;
    startMove(f, nextMove(f, key, place(f), waited), cmd, world);
  }
}

function holdHeavy(f, cmd, dt, world) {
  const a = f.attack;
  a.charge = clamp01(a.charge + dt / COMBAT.chargeTime);
  if (isHeld(cmd, ACT.heavy)) return;
  if (a.charge < 0.14) {
    // Barely held: throw the normal heavy.
    a.holding = false;
    a.phase = 'active';
    return;
  }
  startMove(f, moveById(f, a.move.holdInto), cmd, world);
}

/** Advances the attack. Returns true while it owns the robot's movement. */
export function tickAttack(f, cmd, dt, world) {
  const a = f.attack;
  if (!a.move) {
    if (world.time > a.stringUntil) a.string = '';
    if (!a.queue.length) return false;
    startQueued(f, cmd, world);
    if (!a.move) return false;
  }
  if (a.holding) {
    holdHeavy(f, cmd, dt, world);
    if (a.holding) return false;
  }
  const { move } = a;
  a.cadence = cadence(f, move, a.phase);
  a.time += dt / a.cadence;
  if (a.phase === 'startup') {
    lunge(f, dt);
    if (a.time < move.startup) return true;
    if (move.holdInto && !a.queue.length && isHeld(cmd, ACT.heavy) && !f.climb.active) {
      a.holding = true;
      a.charge = 0;
      a.time = move.startup;
      return true;
    }
    a.phase = 'active';
  }
  if (a.phase === 'active') {
    move.onActive?.(f, world);
    strike(f, world);
    if (!a.move) return true; // parried: the string ends here
    settle(f, dt);
    const landed = move.endsOnLanding && f.body.grounded;
    if (landed) {
      move.onLand(f, world);
      if (!a.move) return true;
      a.time = move.startup + move.active;
    }
    if (a.time >= move.startup + move.active) {
      a.phase = 'recovery';
      if (move.heavy) world.events.emit('swung', f);
      if (!a.move) return true; // what it hit went up in its face
    }
    // Some light attacks turn into something else while the button stays down.
    if (a.phase === 'recovery' && move.keepsInto && !a.queue.length && isHeld(cmd, ACT.light)) {
      startMove(f, moveById(f, move.keepsInto), cmd, world);
      return true;
    }
    if (move.whileHeld && !isHeld(cmd, ACT.light)) a.time = Math.max(a.time, move.startup + move.active);
  } else if (a.phase === 'recovery') {
    settle(f, dt);
  }
  finishOrChain(f, cmd, world);
  return true;
}

function finishOrChain(f, cmd, world) {
  const a = f.attack;
  const { move } = a;
  const ready = a.queue[0] === 'D' ? a.phase !== 'startup' : a.time >= move.chain && a.phase !== 'startup';
  if (a.queue.length && ready) {
    a.stringUntil = world.time + (move.lingers ?? COMBAT.stringTimeout);
    startQueued(f, cmd, world);
    return;
  }
  const restless = a.phase === 'recovery' && a.time > move.chain + 0.06 && readWish(cmd).size > 0.3;
  const total = move.startup + move.active + move.recovery;
  if (a.time < total && !restless) return;
  a.move = null;
  a.phase = 'none';
  a.stringUntil = world.time + (move.lingers ?? COMBAT.stringTimeout);
}
