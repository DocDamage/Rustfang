// A garden weed burner that has seen things.
import { lathe, ring, rod, row, tube, box } from '../../parts/pieces.js';
import { guns } from './guns.js';

const shape = [
  // Two bottles, one of them not empty.
  ...[-0.075, 0.075].flatMap((x, i) => [
    rod(i ? 'kRed' : 'kGreen', [0.068, 0.068, 0.3, 'z', 16], [x, 0.17, -0.13]),
    lathe(i ? 'kRed' : 'kGreen', [[0, 0.06], [0.04, 0.05], [0.068, 0], [0, 0]], 'z', [x, 0.17, 0.02]),
    rod('brass', [0.018, 0.018, 0.05, 'z', 10], [x, 0.17, 0.09]),
      ring('steel', [0.07, 0.009, 'z', 16], [x, 0.17, -0.2]),
    ring('steel', [0.07, 0.009, 'z', 16], [x, 0.17, -0.06])]),
  box('kHazard', [0.05, 0.04, 0.16], [0, 0.245, -0.13]),
  tube('copper', [[-0.075, 0.17, 0.11], [-0.05, 0.22, 0.16], [0, 0.24, 0.2]], 0.013),
  tube('copper', [[0.075, 0.17, 0.11], [0.05, 0.22, 0.16], [0, 0.24, 0.2]], 0.013),
  ring('kRed', [0.032, 0.008, 'y', 12], [0, 0.3, 0.2]), rod('brass', [0.01, 0.01, 0.06, 'y', 8], [0, 0.27, 0.2]),
  // The lance, wrapped against the heat, and its bell.
  rod('iron', [0.028, 0.028, 0.4, 'z', 12], [0, 0.24, 0.38]),
    row(7, [0, 0, 0.036], ring('kRope', [0.03, 0.013, 'z', 10], [0, 0.24, 0.34])),
  lathe('kRust', [[0.03, 0], [0.085, 0.16], [0.092, 0.16], [0.045, -0.02], [0.03, -0.02], [0.03, 0]], 'z',
    [0, 0.24, 0.56], { sides: 14 }),
  // The pilot light never goes out. That is most of the problem.
  tube('brass', [[0, 0.2, 0.3], [0, 0.15, 0.42], [0, 0.155, 0.66]], 0.008),
    rod('kFire', [0.003, 0.02, 0.07, 'z', 8], [0, 0.158, 0.71],
    { glow: true }),
];

export default (mounts) => guns(mounts, { shape });
