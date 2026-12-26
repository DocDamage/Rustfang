// What happens when something is about to hit a fighter: slipped, parried, blocked or taken on the chin.
import { EVADE, PARRY, SHIELD } from '../config/evade.js';
import { TURBO } from '../config/turbo.js';
import { CAR } from '../core/fighter.js';
import { yawOf } from '../core/maths.js';
import { slowTo } from '../core/slow.js';
import { meetWithSign } from '../signature/state.js';

function slip(f, world) {
  if (world.time - f.evade.slipAt < 0.4) return;
  f.evade.slipAt = world.time;
  if (f === world.hero) slowTo(world, EVADE.nearMissPace, EVADE.nearMiss);
  world.events.emit('nearMiss', f);
}

/** `from` is whoever swung, or null for something thrown. */
function turnAside(f, from, world) {
  const e = f.evade;
  const early = world.time - e.parryAt <= PARRY.perfect;
  e.parryUntil = -100;
  e.restUntil = world.time;
  e.countered = world.time;
  e.met = true;
  f.shield.until = -100;
  f.turbo.value = Math.min(TURBO.max, f.turbo.value + PARRY.turbo);
  f.hitstop = PARRY.freeze;
  if (f === world.hero) slowTo(world, PARRY.slowPace, PARRY.slow);
  if (from) {
    const dx = from.body.x - f.body.x;
    const dz = from.body.z - f.body.z;
    const gap = Math.hypot(dx, dz) || 1;
    if (f.form !== CAR) f.yaw = yawOf(dx, dz);
    from.reel(PARRY.stun, early ? { from: f, vx: (dx / gap) * PARRY.throwOut, vy: PARRY.throwUp,
      vz: (dz / gap) * PARRY.throwOut } : null);
  }
  world.events.emit('parry', { by: f, perfect: early, from });
}

function block(f, hit, world) {
  const b = f.body;
  const force = Math.hypot(hit.vx, hit.vz) || 1;
  b.vx += (hit.vx / force) * SHIELD.push;
  b.vz += (hit.vz / force) * SHIELD.push;
  world.events.emit('blocked', { by: f, from: hit.from });
}

/**
 * `hit` is { from, shot, heavy, pierce, vx, vy, vz }. Returns 'missed', 'dodged', 'parried', 'blocked', 'broken' or
 * 'hit'. Only the last two hurt.
 */
export function receive(f, hit, world) {
  const now = world.time;
  if (now < f.evade.safe) {
    slip(f, world);
    return 'dodged';
  }
  const met = meetWithSign(f, hit, world);
  if (met) return met;
  if (!hit.pierce) {
    const parries = hit.shot ? now - f.evade.parryAt <= SHIELD.reflect : true;
    if (now < f.evade.parryUntil && parries) {
      turnAside(f, hit.shot ? null : hit.from, world);
      return 'parried';
    }
    if (now < f.shield.until) {
      if (!hit.heavy || hit.shot) {
        block(f, hit, world);
        return 'blocked';
      }
      f.shield.until = -100;
      world.events.emit('shattered', { by: f, from: hit.from });
      return 'broken';
    }
  }
  return now < f.hurt.safe ? 'missed' : 'hit';
}
