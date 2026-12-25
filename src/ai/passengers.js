// A bot with people on board: when to let them go.
import { MEAT, MEAT_RANGE } from '../config/crowd.js';
import { CAR } from '../core/fighter.js';
import { hold, tap } from './hands.js';

/** Returns true when it has pressed the button. `off` is how far its target is from the nose, in radians. */
export function firePassengers(brain, gap, off, world) {
  const { f, hands } = brain;
  const { cargo, whirl, at } = f.meat;
  if (f.form !== CAR || !cargo.length || whirl > 0) return false;
  const { wait, out } = MEAT[f.def.id];
  if (world.time - at < wait + brain.level.react) return false;
  if (out ? gap > out + 3 : gap > MEAT_RANGE * 0.85 || gap < 6 || off > 0.4) return false;
  if (f.def.id === 'guttermaw') hold(hands, 'grab', 0.7, world.time);
  else tap(hands, 'grab');
  return true;
}
