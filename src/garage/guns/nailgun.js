// Meant for roofs. The hose goes to a bottle of air, and the coil holds three thousand.
import { box, lathe, orbit, ring, rod, row, tube } from '../../parts/pieces.js';
import { guns } from './guns.js';

const shape = [
  box('kYellow', [0.13, 0.17, 0.3], [0, 0.19, -0.1], { cut: 0.03 }),
    rod('kYellow', [0.085, 0.085, 0.16, 'z', 18], [0, 0.24, 0.07]),
  lathe('dark', [[0, -0.02], [0.09, -0.02], [0.09, 0.03], [0.07, 0.05], [0, 0.05]], 'z', [0, 0.24, 0.15]),
  // One long, very straight barrel.
  rod('steel', [0.026, 0.026, 0.62, 'z', 12], [0, 0.24, 0.46]),
    row(5, [0, 0, 0.1], ring('iron', [0.03, 0.008, 'z', 12], [0, 0.24, 0.4])),
  box('iron', [0.06, 0.07, 0.07], [0, 0.24, 0.77]), rod('seam', [0.012, 0.012, 0.01, 'z', 8], [0, 0.24, 0.81]),
  box('dark', [0.03, 0.04, 0.5], [0, 0.19, 0.42]),
  // Sight.
  rod('dark', [0.024, 0.024, 0.2, 'z', 12], [0, 0.345, -0.03]),
    rod('kCyan', [0.018, 0.018, 0.01, 'z', 12], [0, 0.345, 0.075], { glow: true }),
  row(2, [0, 0, 0.1], box('steel', [0.02, 0.05, 0.02], [0, 0.31, -0.03])),
  // Air.
  rod('kRed', [0.055, 0.055, 0.2, 'z', 14], [-0.13, 0.13, -0.12]),
    lathe('kRed', [[0, 0.05], [0.035, 0.04], [0.055, 0], [0, 0]], 'z',
    [-0.13, 0.13, -0.02]),
  tube('rubber', [[-0.13, 0.13, -0.22], [-0.11, 0.18, -0.32], [-0.02, 0.22, -0.3], [0, 0.22, -0.24]], 0.015),
];

const coil = [
  rod('kPlate', [0.105, 0.105, 0.05, 'x', 22]), rod('kRed', [0.05, 0.05, 0.06, 'x', 14]),
  orbit(20, 'x', rod('kSaw', [0.006, 0.006, 0.075, 'x', 6], [0, 0.098, 0])),
];

export default (mounts) => guns(mounts, { shape, moving: [{ p: [0.11, 0.15, 0.02], whirl: ['x', 0.6], shape: coil }] });
