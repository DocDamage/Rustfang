// Blows that come from straight ahead do not stop some charges, and some stances. From anywhere else they do.
import { CAR_SPECS } from '../config/car-moves.js';
import { SUPERS } from '../config/supers.js';
import { ULTIMATES } from '../config/ultimates.js';

/** Whatever he is in the middle of. `braces` in it is how squarely a blow has to come, `soak` how much is felt. */
function stance(f) {
  const { on, wind } = f.super;
  if (on) return wind > 0 ? null : SUPERS[on] ?? ULTIMATES[on];
  if (f.tactic.phase === 'go') return CAR_SPECS[f.tactic.on];
  return f.attack.phase === 'active' ? f.attack.move : null;
}

function faces(f, hit) {
  const least = f.sign.braces || stance(f)?.braces || 0;
  if (!least || hit.shattered) return false;
  const force = Math.hypot(hit.vx, hit.vz);
  return force > 0.1 && -(hit.vx * Math.sin(f.yaw) + hit.vz * Math.cos(f.yaw)) / force > least;
}

/** Whether `f` carries on as if nothing had happened. The armor is lost all the same. */
export function shrugsOff(f, hit, world) {
  if (!faces(f, hit)) return false;
  if (!f.super.on && !f.tactic.on) f.attack.move?.onBraced?.(f, hit, world);
  return true;
}

/** What is left of a blow that meets the thick end of him. */
export const soaked = (f, hit) => (hit.kind !== 'ultimate' && faces(f, hit) ? hit.damage * (stance(f)?.soak ?? 1) :
  hit.damage);
