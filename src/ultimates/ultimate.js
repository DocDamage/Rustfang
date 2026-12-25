// Asking for an ultimate, and the half-second warning everybody gets before any of them starts.
import { isUltimate } from '../config/kits.js';
import { RAGE, ULTIMATES } from '../config/ultimates.js';
import { ULTIMATE_MOVES } from './registry.js';

export const ultReady = (f) => f.rage >= RAGE.full && !f.super.on;

/** Called once everything else the fighter was doing has been stopped. */
export function startUltimate(f, world) {
  const s = f.super;
  f.rage = 0;
  s.wind = ULTIMATES.wind;
  s.missed = false;
  ULTIMATE_MOVES[s.on].start(f, world);
  world.events.emit('ultimate', { by: f, kind: s.on, name: ULTIMATES[s.on].name, target: s.target });
}

export function runUltimate(f, cmd, dt, world) {
  const s = f.super;
  const { wind, run } = ULTIMATE_MOVES[s.on];
  if (s.wind > 0) {
    s.wind -= dt;
    wind(f, dt, cmd, world);
    if (s.wind <= 0) world.events.emit('ultGo', { by: f, kind: s.on });
    return;
  }
  run(f, cmd, dt, world);
}

/** Knocked out of the wind-up: some of the Rage comes back. */
export function breakUltimate(f) {
  if (!isUltimate(f.super.on) || f.super.wind <= 0) return;
  f.super.wind = 0;
  f.rage = Math.max(f.rage, RAGE.kept);
}
