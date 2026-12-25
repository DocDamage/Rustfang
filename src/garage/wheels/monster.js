// The car underneath is mostly along for the ride.
import { drum } from '../../parts/wheels.js';
import { box, lathe, orbit, ring, rod } from '../../parts/pieces.js';
import { wheels } from './wheels.js';

function balloon(r, w) {
  const h = w / 2;
  const rim = r * 0.46;
  const lug = (side, start) => [
    orbit(11, 'x', box('rubber', [h * 0.92, 0.07, r * 0.2], [h * 0.5 * side, r * 0.965, 0],
      { cut: 0.012, turn: [0, 0.42 * side, 0], taper: [0.88, 0.75, 0] }), start),
    orbit(11, 'x', box('rubber', [0.05, r * 0.17, r * 0.13], [h * 0.97 * side, r * 0.86, 0], { cut: 0.01 }),
      start + 0.1),
  ];
  return { shape: [
    lathe('rubber', [[rim, h * 0.7], [r * 0.6, h * 0.98], [r * 0.78, h], [r * 0.92, h * 0.86], [r * 0.95, h * 0.5],
      [r * 0.95, -h * 0.5], [r * 0.92, -h * 0.86], [r * 0.78, -h], [r * 0.6, -h * 0.98], [rim, -h * 0.7]], 'x',
        [0, 0, 0],
    { sides: 26 }),
    lug(1, 0), lug(-1, Math.PI / 11),
    lathe('rubber', [[r * 0.76, 0.006], [r * 0.76, -0.004], [r * 0.56, -0.004], [r * 0.56, 0.006], [r * 0.76, 0.006]],
      'x',
      [h * 0.985, 0, 0], { sides: 26, decal: 'tyre' }),
    // A beadlock ring full of bolts round a deep, dented dish.
    lathe('kRed', [[rim + 0.03, h * 0.72], [rim + 0.03, h * 0.94], [rim * 0.88, h * 0.94], [rim * 0.88, h * 0.72],
      [rim + 0.03, h * 0.72]], 'x', [0, 0, 0], { sides: 24 }),
    orbit(14, 'x', rod('chrome', [0.012, 0.012, 0.02, 'x', 6], [h * 0.95, rim * 0.98, 0])),
    lathe('chrome', [[rim * 0.88, h * 0.8], [rim * 0.4, h * 0.2], [0, h * 0.2], [0, h * 0.1], [rim * 0.92, -h * 0.8]],
      'x',
      [0, 0, 0], { sides: 24 }),
    orbit(5, 'x', rod('seam', [rim * 0.11, rim * 0.11, 0.02, 'x', 10], [h * 0.5, rim * 0.64, 0])),
    rod('kPlate', [rim * 0.3, rim * 0.36, h * 0.5, 'x', 8], [h * 0.42, 0, 0]),
    ring('kYellow', [rim * 0.3, 0.012, 'x', 14], [h * 0.68, 0, 0]),
    drum(rim * 1.05, h * 0.9),
  ] };
}

export default (mounts, parts) => wheels(mounts, parts, { grow: 1.27, widen: 1.22 }, balloon);
