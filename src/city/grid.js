// Which block is where, and which share a street.
import { CITY } from '../config/city.js';
import { blockAt } from '../physics/land.js';

const { cell, across } = CITY;
const SPAN = (cell * across) / 2;
export const BLOCKS = across * across;
export { blockAt };

export const middleOf = (i) => ({ x: ((i % across) + 0.5) * cell - SPAN,
  z: (Math.floor(i / across) + 0.5) * cell - SPAN });

/** Blocks that share a street with this one, as { to, dx, dz }. */
export function nextTo(i) {
  const col = i % across;
  const row = Math.floor(i / across);
  return [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .filter(([dx, dz]) => col + dx >= 0 && col + dx < across && row + dz >= 0 && row + dz < across)
    .map(([dx, dz]) => ({ to: i + dx + dz * across, dx, dz }));
}

/** True when every block in `left` can be reached from every other without crossing water. */
export function joined(left) {
  if (!left.length) return true;
  const seen = new Set([left[0]]);
  const queue = [left[0]];
  while (queue.length) {
    for (const { to } of nextTo(queue.pop())) {
      if (seen.has(to) || !left.includes(to)) continue;
      seen.add(to);
      queue.push(to);
    }
  }
  return seen.size === left.length;
}
