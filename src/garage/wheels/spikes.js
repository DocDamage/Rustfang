// For ice, walls and people.
import { drum } from '../../parts/wheels.js';
import { box, lathe, orbit, ring, rod } from '../../parts/pieces.js';
import { wheels } from './wheels.js';

function spiked(r, w) {
  const h = w / 2;
  const rim = r * 0.6;
  const spike = (x, lean) => rod('kSaw', [0.002, 0.024, 0.075, 'y', 6], [x, r + 0.018, 0], { turn: [0, 0, lean] });
  return { shape: [
    lathe('rubber', [[rim, h * 0.8], [r * 0.74, h], [r * 0.92, h * 0.94], [r * 0.985, h * 0.7], [r * 0.985, -h * 0.7],
      [r * 0.92, -h * 0.94], [r * 0.74, -h], [rim, -h * 0.8]], 'x', [0, 0, 0], { sides: 24 }),
    // Steel bands with the spikes welded to them.
    ...[-0.52, 0.52].map((x) => lathe('iron', [[r * 0.98, 0.028], [r * 1.006, 0.024], [r * 1.006, -0.024],
      [r * 0.98, -0.028],
      [r * 0.98, 0.028]], 'x', [h * x, 0, 0], { sides: 24 })),
    orbit(13, 'x', spike(h * 0.52, -0.22)), orbit(13, 'x', spike(-h * 0.52, 0.22), 0.24),
    orbit(13, 'x', box('dark', [h * 0.7, 0.022, 0.05], [0, r * 0.985, 0], { cut: 0 }), 0.12),
    // Six blunt spokes and a hub with one more spike on it.
    lathe('kPlate', [[rim + 0.012, h * 0.8], [rim + 0.012, h * 0.98], [rim * 0.9, h * 0.98], [rim * 0.84, h * 0.4],
      [rim * 0.84, -h * 0.9], [rim + 0.012, -h * 0.9]], 'x', [0, 0, 0], { sides: 24 }),
    rod('dark', [rim * 0.84, rim * 0.84, 0.03, 'x', 20], [h * 0.18, 0, 0]),
    orbit(6, 'x', box('kPlate', [0.05, rim * 0.72, rim * 0.22], [h * 0.5, rim * 0.5, 0], { cut: 0.014 })),
    orbit(6, 'x', rod('chrome', [0.014, 0.014, 0.025, 'x', 6], [h * 0.5 + 0.034, rim * 0.68, 0])),
    rod('iron', [rim * 0.3, rim * 0.34, 0.08, 'x', 12], [h * 0.62, 0, 0]),
    ring('steel', [rim * 0.3, 0.012, 'x', 14], [h * 0.62 + 0.04, 0, 0]),
    rod('kSaw', [0.004, rim * 0.2, 0.13, 'x', 8], [h * 0.62 + 0.1, 0, 0]),
    drum(rim, h),
  ] };
}

export default (mounts, parts) => wheels(mounts, parts, {}, spiked);
