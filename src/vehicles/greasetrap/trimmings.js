// Fittings used all over the truck: checkerboard belts, rivets, bulbs, hinges and backing.
import { lathe, row } from '../../parts/pieces.js';
import { box, rod } from './stock.js';

const CHECK = 0.076;

/** The diner checkerboard that runs right round the truck. Lies on a panel facing +X, `long` metres along Z. */
export function checks(long, x, y, z = 0) {
  const count = Math.round(long / CHECK);
  const step = long / count;
  const line = (first) => {
    const squares = Math.ceil((count - first) / 2);
    const middle = (first + squares - 1 - (count - 1) / 2) * step;
    return row(squares, [0, 0, step * 2], box('trim', [0.016, CHECK, step], [x + 0.006, y + (first - 0.5) * CHECK,
      z + middle], { cut: 0 }));
  };
  return [
    box('cream', [0.016, CHECK * 2, long], [x, y, z], { cut: 0 }), line(0), line(1),
    ...[1, -1].map((side) => box('chrome', [0.03, 0.018, long], [x + 0.004, y + side * (CHECK + 0.008), z],
      { cut: 0.005 })),
  ];
}

/** Rivets in a line on a face pointing along `axis`. */
export const rivets = (count, step, at, axis = 'x', color = 'steel') => (
  row(count, step, lathe(color, [[0, 0.012], [0.011, 0.012], [0.018, -0.004]], axis, at, { sides: 4 })));

/** A warm glass bulb in a brass collar, pointing up. */
export const bulb = (at, size = 0.034) => [
  rod('brass', [size * 0.7, size * 0.8, size * 1.1, 'y', 5], at),
  lathe('lamp', [[0, size * 2.7], [size * 0.9, size * 2], [size, size * 1.1], [size * 0.5, size * 0.4]], 'y', at,
    { sides: 6, glow: true }),
];

/** The unpainted inside of a panel facing +X: dark liner, frame ribs and a rail. */
export const liner = (high, long, x = -0.06) => [
  box('dark', [0.05, high, long], [x, 0, 0]),
  row(Math.max(2, Math.round(long / 0.34)), [0, 0, 0.32], box('iron', [0.05, high * 0.94, 0.05], [x - 0.035, 0, 0],
    { cut: 0 })),
  box('steel', [0.03, 0.05, long * 0.92], [x - 0.055, high * 0.22, 0]),
];

/** A strap hinge with its pin, lying along Z on a face pointing along X. */
export const hinge = (at, long = 0.2) => [
  box('steel', [0.022, 0.06, long], at, { cut: 0.008 }),
  rod('iron', [0.022, 0.022, 0.1, 'y', 8], [at[0] + 0.012, at[1], at[2] - long / 2]),
  rod('chrome', [0.012, 0.012, 0.02, 'x', 6], [at[0] + 0.016, at[1], at[2] + long * 0.28]),
];

/** Copies of one piece in rows and columns. */
export const grid = (countA, stepA, countB, stepB, piece) => (
  row(countA, stepA, piece).flatMap((first) => row(countB, stepB, first)));

/** Copies of one piece in a circle of `radius` round `at`, across `axis`. For bolts that are off the part's middle. */
export const circle = (count, axis, radius, at, piece) => Array.from({ length: count }, (_, i) => {
  const a = (i * Math.PI * 2) / count;
  const [u, v] = [Math.cos(a) * radius, Math.sin(a) * radius];
  const [x, y, z] = at;
  return { ...piece, at: axis === 'x' ? [x, y + u, z + v] : axis === 'y' ? [x + u, y, z + v] : [x + u, y + v, z] };
});
