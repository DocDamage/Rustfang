// The super meter: fills by itself, empties at once, and is shared by both forms. Ultimates run in the same slot, so
// one can never overlap the other, but they are paid for with Rage.
import { isUltimate, superOf, ultimateOf } from '../config/kits.js';
import { RAGE } from '../config/ultimates.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { cancelAttack } from '../combat/attack.js';
import { putDown } from '../combat/held.js';
import { stopGear } from '../traversal/gear.js';
import { ULTIMATE_MOVES } from '../ultimates/registry.js';
import { runUltimate, startUltimate, ultReady } from '../ultimates/ultimate.js';
import { SUPER_MOVES } from './registry.js';

export const superReady = (f) => f.super.charge >= 1 && !f.super.on;

const formOf = (kind) => (SUPER_MOVES[kind] ?? ULTIMATE_MOVES[kind]).form;

function begin(f, kind, world) {
  const s = f.super;
  s.on = kind;
  f.hitstop = 0;
  f.jump.charging = false;
  f.evade.time = 0;
  f.dash.time = 0;
  f.slide.on = false;
  putDown(f, world);
  stopGear(f, null, world);
  if (isUltimate(kind)) {
    cancelAttack(f);
    startUltimate(f, world);
    return;
  }
  s.charge = 0;
  world.events.emit('super', f);
  SUPER_MOVES[kind].start(f, world);
}

/** Fills the meter and starts a super when it is asked for. Climbing and swinging robots have to let go first. */
export function tickSuper(f, cmd, dt, world) {
  const s = f.super;
  if (s.on && formOf(s.on) !== f.form) s.on = '';
  if (!s.on) s.charge = Math.min(1, s.charge + dt / f.def.recharge);
  if (!world.bout && !s.on) f.rage = Math.min(RAGE.full, f.rage + RAGE.practice * dt);
  const ultimate = wasPressed(cmd, ACT.ultimate);
  if (!ultimate && !wasPressed(cmd, ACT.super)) return;
  if (s.on || f.state !== 'ok' || f.climb.active || f.swing.kind || f.tie.kind) return;
  if (ultimate) {
    if (ultReady(f)) begin(f, ultimateOf(f.def.id, f.form), world);
    else world.events.emit('notReady', { f, meter: 'rage' });
  } else if (f.def.id === 'backdraft' && f.tour.pressure < 25) {
    world.events.emit('notReady', { f, meter: 'pressure' });
  } else if (superReady(f)) begin(f, superOf(f.def.id, f.form), world);
  else world.events.emit('notReady', { f, meter: 'super' });
}

/** Drives the body while a super runs. Returns true when it did. */
export function runSuper(f, cmd, dt, world) {
  const { on } = f.super;
  if (!on) return false;
  if (isUltimate(on)) runUltimate(f, cmd, dt, world);
  else SUPER_MOVES[on].tick(f, dt, world, cmd);
  return true;
}
