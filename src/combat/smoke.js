// Whether somebody has been lost sight of. Only aim and attention are fooled: what hits him still hits him.
import { SMOKE } from '../config/smoke.js';

/** `target` cannot be made out from `x`, `z` just now. */
export const hidden = (world, target, x, z) => target.smokeUntil > world.time
  && Math.hypot(target.body.x - x, target.body.z - z) > SMOKE.near;
