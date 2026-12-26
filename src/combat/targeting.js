// Picks who an attack should lunge at, so combos connect on a stick without precise aim.
import { allied } from '../core/teams.js';
import { COMBAT } from '../config/combat.js';
import { hidden } from './smoke.js';

/** Best target around a facing direction, preferring close and straight ahead. */
export function seekTarget(world, f, dirX, dirZ, range = COMBAT.seekRange) {
  let best = null;
  let bestScore = Infinity;
  for (const t of world.targets) {
    if (allied(world, t, f)) continue;
    if (t === f || !t.canBeHit() || hidden(world, t, f.body.x, f.body.z)) continue;
    const dx = t.body.x - f.body.x;
    const dz = t.body.z - f.body.z;
    const dy = t.body.y - f.body.y;
    const gap = Math.hypot(dx, dz);
    if (gap > range || Math.abs(dy) > COMBAT.seekHeight) continue;
    const facing = gap > 0.5 ? (dx * dirX + dz * dirZ) / gap : 1;
    if (facing < COMBAT.seekCone && gap > 3.2) continue;
    const loyal = t === f.attack.target ? -2.5 : 0;
    const score = gap + (1 - facing) * 4 + Math.abs(dy) * 0.6 + loyal;
    if (score < bestScore) {
      bestScore = score;
      best = t;
    }
  }
  return best;
}
