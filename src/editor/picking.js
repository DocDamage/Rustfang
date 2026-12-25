// Works out which piece a line of sight touches first.
import { START } from '../arena/edit.js';
import { firstHit } from '../physics/queries.js';

const SOFT = 2.4; // how near a line must pass to a pad, dummy or hoop, which have no solid parts

const hit = { group: -1, t: 1 };

/** Distance from a point to a line of sight, and how far along it that is (0 to 1). */
function passBy({ from, to }, x, y, z) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dz = to.z - from.z;
  const t = ((x - from.x) * dx + (y - from.y) * dy + (z - from.z) * dz) / (dx * dx + dy * dy + dz * dz);
  return { t, gap: Math.hypot(from.x + dx * t - x, from.y + dy * t - y, from.z + dz * t - z) };
}

/** The piece under a line of sight and the height where the line meets it. `picked` is -1 for open ground. */
export function pieceAt(plan, line) {
  firstHit(plan.colliders, line.from, line.to, hit);
  let best = hit.group;
  let bestT = hit.t;
  for (const { piece, group, blocks } of plan.parts) {
    if (blocks.length || piece.h > 4 && piece.k !== 'hoop' && piece.k !== 'pad') continue;
    const high = piece.k === 'hoop' ? piece.h : 1;
    const { t, gap } = passBy(line, piece.x, piece.y + high, piece.z);
    const size = piece.k === 'hoop' ? piece.w / 2 + 1 : Math.max(SOFT, (piece.w ?? 0) / 2);
    if (t > 0 && t < bestT && gap < size) {
      best = group;
      bestT = t;
    }
  }
  const { from, to } = line;
  const [x, z] = [plan.spawn.x, plan.spawn.z];
  const start = passBy(line, x, 2, z);
  if (start.t > 0 && start.t < bestT && start.gap < SOFT) return { picked: START, y: 0 };
  return { picked: best, y: from.y + (to.y - from.y) * bestT };
}
