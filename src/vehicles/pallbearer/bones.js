// Joints, bones, pistons and springs in this fighter's own skeletal style. Everything lies along Z.
import { lathe, ring, rod, twin } from '../../parts/pieces.js';

/** A long bone with knuckled ends. */
export const bone = (long, r, at = [0, 0, 0]) => lathe('body', [[0, -long / 2 - 0.02], [r * 1.5, -long / 2],
  [r * 1.85, -long / 2 + 0.05], [r * 1.5, -long / 2 + 0.11], [r * 1.05, -long / 2 + 0.22], [r * 0.9, 0],
  [r * 1.05, long / 2 - 0.22], [r * 1.5, long / 2 - 0.11], [r * 1.85, long / 2 - 0.05], [r * 1.5, long / 2],
  [0, long / 2 + 0.02]], 'z', at, { sides: 9 });

/** A knuckle joint across the limb with a domed cap at each side. */
export const knuckle = (radius, width, [x, y, z] = [0, 0, 0]) => [
  rod('iron', [radius, radius, width, 'x', 12], [x, y, z]),
  ...[1, -1].flatMap((side) => [
    rod('steel', [radius * 1.1, radius * 1.1, width * 0.16, 'x', 12], [x + width * 0.32 * side, y, z]),
    lathe('chrome', [[0, 0.05], [radius * 0.5, 0.042], [radius * 0.84, 0.012], [radius * 0.9, 0], [0, 0]], 'x',
      [x + (width / 2) * side, y, z], { sides: 12, turn: side < 0 ? [0, 0, Math.PI] : [0, 0, 0] }),
  ]),
];

/** A slim piston: dull cylinder, collar, bright rod. */
export const piston = (x, y, from, to, radius) => {
  const middle = from + (to - from) * 0.55;
  return [
    rod('iron', [radius, radius, middle - from, 'z', 9], [x, y, (from + middle) / 2]),
    rod('steel', [radius * 1.25, radius * 1.25, radius * 0.7, 'z', 9], [x, y, middle - 0.02]),
    rod('chrome', [radius * 0.5, radius * 0.5, to - middle, 'z', 7], [x, y, (middle + to) / 2]),
  ];
};

export const spring = ([x, y], radius, from, to, turns, wire) => Array.from({ length: turns }, (_, i) => (
  ring('spring', [radius, wire, 'z', 7], [x, y, from + ((to - from) * (i + 0.5)) / turns], { turn: [0.18, 0, 0] })));

/** Two matching pistons either side of a limb. */
export const pistons = (...args) => twin(piston(...args));
