// Bots with something missing: finding a replacement, and fighting as if there might not be one.
import { BOTS } from '../config/bots.js';
import { LOSS } from '../config/loss.js';
import { useFor } from '../combat/salvage.js';

/** How badly off a bot is: 1 is whole, less is more desperate. */
export const patience = ({ loss }) => (loss.arm || loss.wheel ? BOTS.desperate : 1);

/** The nearest loose part that would mend something, or null. */
export function findSpare(brain, world) {
  const { f } = brain;
  let best = null;
  let bestGap = BOTS.scavenge;
  for (const item of world.props.awake) {
    if (!item.spec.spare || item.state !== 'lying' || brain.shunned === item || !useFor(f, item)) continue;
    if (world.time - item.bornAt < LOSS.settle || (world.sinking && !world.sinking.isSafe(item.x, item.z))) continue;
    const gap = Math.hypot(item.x - f.body.x, (item.y - f.body.y) * 1.6, item.z - f.body.z);
    if (gap < bestGap) [best, bestGap] = [item, gap];
  }
  return best;
}

/** Which way round to circle: a missing arm or wheel is kept on the far side of whoever is being fought. */
export function guardedSide(brain) {
  const { loss } = brain.f;
  if (loss.arm) return 1;
  return loss.wheel ? loss.side : brain.side;
}
