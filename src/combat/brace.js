// Blows that come from straight ahead do not stop some charges. From anywhere else they do.
import { CAR_SPECS } from '../config/car-moves.js';
import { SUPERS } from '../config/supers.js';

function braces(f) {
  if (f.sign.braces) return f.sign.braces;
  if (f.super.on) return f.super.wind > 0 ? 0 : SUPERS[f.super.on]?.braces ?? 0;
  return f.tactic.phase === 'go' ? CAR_SPECS[f.tactic.on].braces ?? 0 : 0;
}

/** Whether `f` carries on as if nothing had happened. The armor is lost all the same. */
export function shrugsOff(f, hit) {
  const least = braces(f);
  if (!least || hit.shattered) return false;
  const force = Math.hypot(hit.vx, hit.vz);
  return force > 0.1 && -(hit.vx * Math.sin(f.yaw) + hit.vz * Math.cos(f.yaw)) / force > least;
}
