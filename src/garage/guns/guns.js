// Guns come in pairs, one each side. They point along +Z, with the bolts that hold them on at y = 0.
import { box, rod, scaled } from '../../parts/pieces.js';

const mount = [box('iron', [0.12, 0.05, 0.22], [0, 0.02, 0]), rod('steel', [0.035, 0.045, 0.1, 'y', 12], [0, 0.07, 0]),
  rod('chrome', [0.015, 0.015, 0.15, 'x', 8], [0, 0.08, 0])];

/** `moving` lists { p, whirl, shape }. */
export function guns({ guns: { k = 1, car, bone, bot, right } }, { shape, moving = [] }) {
  return { pieces: [
    { name: 'gun', mirror: true, shape: scaled(k, ...[mount, shape].flat(4)), car, bone, bot, right, delay: 0.16 },
    ...moving.map(({ p, whirl, shape: turning }, i) => ({ name: `gun-turn${i}`, mirror: true, on: 'gun', whirl,
      at: { p: p.map((v) => v * k) }, shape: scaled(k, ...turning.flat(4)) }))] };
}
