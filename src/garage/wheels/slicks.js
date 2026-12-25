// Bald, wide and warm. The wheels behind them are drilled to nothing.
import { drum } from '../../parts/wheels.js';
import { box, lathe, orbit, ring, rod } from '../../parts/pieces.js';
import { wheels } from './wheels.js';

function slick(r, w) {
  const h = w / 2;
  const rim = r * 0.64;
  return { shape: [
    lathe('rubber', [[rim, h * 0.86], [r * 0.8, h], [r * 0.955, h * 0.9], [r, h * 0.66], [r, -h * 0.66],
      [r * 0.955, -h * 0.9],
      [r * 0.8, -h], [rim, -h * 0.86]], 'x', [0, 0, 0], { sides: 34 }),
    // Yellow lettering's worth of ring, and little tufts where the mould joined.
    ring('kYellow', [r * 0.82, 0.009, 'x', 34], [h * 0.99, 0, 0]),
    orbit(18, 'x', box('rubber', [0.012, 0.018, 0.006], [h * 0.3, r + 0.006, 0], { cut: 0 })),
    orbit(18, 'x', box('rubber', [0.012, 0.018, 0.006], [-h * 0.3, r + 0.006, 0], { cut: 0 }), 0.17),
    // A dished, drilled disc held by one great nut.
    lathe('chrome', [[rim + 0.014, h * 0.84], [rim + 0.014, h * 1.02], [rim * 0.95, h * 1.02], [rim * 0.84, h * 0.5],
      [rim * 0.3, h * 0.72], [rim * 0.3, h * 0.6], [rim * 0.84, h * 0.36], [rim * 0.9, -h * 0.9],
        [rim + 0.012, -h * 0.9]],
    'x', [0, 0, 0], { sides: 30 }),
    lathe('steel', [[0, h * 0.66], [rim * 0.86, h * 0.46], [rim * 0.86, h * 0.34], [0, h * 0.5]], 'x', [0, 0, 0],
      { sides: 26 }),
    orbit(8, 'x', rod('seam', [rim * 0.1, rim * 0.1, 0.03, 'x', 12], [h * 0.57, rim * 0.56, 0])),
    orbit(16, 'x', rod('brass', [0.008, 0.008, 0.014, 'x', 6], [h * 1.03, rim * 0.975, 0])),
    rod('kRed', [rim * 0.24, rim * 0.28, 0.06, 'x', 6], [h * 0.8, 0, 0]),
    rod('chrome', [rim * 0.1, rim * 0.1, 0.05, 'x', 10], [h * 0.98, 0, 0]),
    drum(rim, h),
  ] };
}

export default (mounts, parts) => wheels(mounts, parts, { widen: 1.12 }, slick);
