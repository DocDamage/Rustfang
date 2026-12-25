// Wheels lie with their axle along X and their outside facing +X.
import { box, lathe, orbit, rod } from './pieces.js';

/** A fat, lettered tyre with staggered tread. `rim` is the radius of the hole. */
export function tyre(radius, width, rim = radius * 0.62, blocks = 26) {
  const h = width / 2;
  const tread = (side, start) => orbit(blocks, 'x', box('dark', [h * 0.66, 0.02, (radius * 3) / blocks],
    [h * 0.42 * side, radius + 0.002, 0], { cut: 0, turn: [0, 0.35 * side, 0] }), start);
  return [
    lathe('rubber', [[rim, h * 0.8], [radius * 0.72, h], [radius * 0.9, h * 0.97], [radius * 0.985, h * 0.74],
      [radius, h * 0.4], [radius, -h * 0.4], [radius * 0.985, -h * 0.74], [radius * 0.9, -h * 0.97],
      [radius * 0.72, -h], [rim, -h * 0.8]], 'x', [0, 0, 0], { sides: 26 }),
    tread(1, 0), tread(-1, Math.PI / blocks),
    // Raised lettering on both walls.
    ...[h, -h].map((x) => lathe('rubber', [[radius * 0.93, 0.004], [radius * 0.93, -0.004], [radius * 0.66, -0.004],
      [radius * 0.66, 0.004], [radius * 0.93, 0.004]], 'x', [x, 0, 0], { sides: 30, decal: 'tyre' })),
  ];
}

/** The inside of a wheel: brake drum, bearing and cooling fins. Seen from behind on most robots. */
export const drum = (rim, h) => [
  rod('iron', [rim * 0.8, rim * 0.8, 0.04, 'x', 20], [-h * 0.7, 0, 0]),
  rod('steel', [0.07, 0.07, 0.1, 'x', 10], [-h * 0.9, 0, 0]),
  orbit(8, 'x', box('dark', [0.03, 0.08, 0.02], [-h * 0.84, rim * 0.55, 0], { cut: 0 })),
];

/** A deep five-spoke mag wheel with its tyre. */
export function magWheel(radius, width) {
  const h = width / 2;
  const rim = radius * 0.62;
  return [
    tyre(radius, width, rim),
    // Rim, dish, spokes, hub and nuts.
    lathe('chrome', [[rim + 0.012, h * 0.82], [rim + 0.012, h * 1.02], [rim * 0.93, h * 1.02], [rim * 0.86, h * 0.45],
      [rim * 0.86, -h * 0.9], [rim + 0.01, -h * 0.9]], 'x', [0, 0, 0], { sides: 26 }),
    lathe('seam', [[0, h * 0.2], [rim * 0.88, h * 0.2], [rim * 0.88, h * 0.1], [0, h * 0.1]], 'x', [0, 0, 0],
      { sides: 20 }),
    rod('iron', [rim * 0.66, rim * 0.66, 0.03, 'x', 20], [h * 0.34, 0, 0]),
    orbit(5, 'x', box('chrome', [0.05, rim * 0.72, rim * 0.34], [h * 0.68, rim * 0.52, 0],
      { taper: [1, 0.7, 0], cut: 0.018 })),
    orbit(5, 'x', box('seam', [0.012, rim * 0.4, rim * 0.09], [h * 0.68 + 0.028, rim * 0.56, 0], { cut: 0 })),
    lathe('chrome', [[0, h + 0.03], [rim * 0.16, h + 0.02], [rim * 0.22, h * 0.8], [rim * 0.34, h * 0.68],
      [rim * 0.34, h * 0.4], [0, h * 0.4]], 'x', [0, 0, 0], { sides: 18 }),
    orbit(5, 'x', rod('steel', [0.016, 0.016, 0.03, 'x', 6], [h * 0.76, rim * 0.27, 0]), Math.PI / 5),
    drum(rim, h),
  ];
}
