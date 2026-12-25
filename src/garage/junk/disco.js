// From the Rialto, before it was a car park.
import { box, orbit, ring, rod, tube, twin } from '../../parts/pieces.js';
import { junk } from './junk.js';

const R = 0.17;
const GLOWS = ['kPink', 'kCyan', 'kLime', 'amber'];

/** Mirror tiles in rows round a ball. A few of them have caught the light. */
const ball = [
  rod('dark', [R * 0.9, R * 0.9, R * 0.9, 'y', 16]),
  ...[-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].flatMap((up, n) => {
    const count = Math.max(5, Math.round(18 * Math.cos(up)));
    const size = [0.048, 0.056, 0.016];
    return Array.from({ length: count }, (_, i) => {
      const lit = (i * 5 + n * 3) % 11 === 0;
      return box(lit ? GLOWS[(i + n) % 4] : 'kMirror', size, [0, Math.sin(up) * R, Math.cos(up) * R], {
        turn: [-up, 0, 0], cut: 0, glow: lit, spin: ['y', ((i + (n % 2) / 2) / count) * Math.PI * 2] });
    });
  }),
  rod('chrome', [0.03, 0.03, 0.05, 'y', 12], [0, R + 0.01, 0]),
];

const shape = [
  rod('dark', [0.17, 0.19, 0.05, 'y', 20], [0, 0.025, 0]), ring('chrome', [0.175, 0.012, 'y', 22], [0, 0.05, 0]),
  orbit(8, 'y', rod('amber', [0.014, 0.014, 0.02, 'z', 8], [0, 0.025, 0.185], { glow: true })),
  // The arm it hangs from.
  twin(tube('chrome', [[0.15, 0.04, -0.03], [0.24, 0.2, -0.03], [0.2, 0.42, -0.02], [0, 0.52, 0]], 0.016)),
  rod('chrome', [0.012, 0.012, 0.09, 'y', 8], [0, 0.48, 0]),
  // Two spotlights.
  twin(rod('dark', [0.045, 0.03, 0.09, 'z', 12], [0.19, 0.1, 0.12], { turn: [-0.7, -0.5, 0] }),
    rod('kPink', [0.036, 0.036, 0.01, 'z', 12], [0.168, 0.135, 0.158], { turn: [-0.7, -0.5, 0], glow: true })),
];

export default (mounts) => junk(mounts, { shape, moving: [{ p: [0, 0.255, 0], whirl: ['y', 0.35], shape: ball }] });
