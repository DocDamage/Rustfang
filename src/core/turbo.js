// Spending and refilling the shared turbo meter.
import { isBlazing } from '../combat/style.js';
import { STYLE } from '../config/style.js';
import { TURBO } from '../config/turbo.js';

/** Spends the full cost or nothing. */
export function spendTurbo(f, cost) {
  if (f.turbo.value < cost) return false;
  f.turbo.value -= cost;
  f.turbo.wait = TURBO.refillDelay;
  return true;
}

/** Drains over time and reports whether anything was left. */
export function drainTurbo(f, amount) {
  if (f.turbo.value <= 0) return false;
  f.turbo.value = Math.max(0, f.turbo.value - amount);
  f.turbo.wait = TURBO.refillDelay;
  return true;
}

export function tickTurbo(f, dt) {
  if (f.turbo.wait > 0) f.turbo.wait -= dt;
  else f.turbo.value = Math.min(TURBO.max, f.turbo.value
    + TURBO.refill * f.tune.refill * (isBlazing(f) ? STYLE.blazeRefill : 1) * dt);
}
