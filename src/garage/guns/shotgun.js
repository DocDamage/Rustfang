// Drainpipe, mostly.
import { box, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { guns } from './guns.js';

const shape = [
  box('kWood', [0.17, 0.11, 0.26], [0, 0.15, -0.16], { cut: 0.03, taper: [0.86, 0.9, 0] }),
  box('kPlate', [0.24, 0.14, 0.2], [0, 0.19, 0.0], { cut: 0.02 }),
  twin(
    rod('kRust', [0.072, 0.06, 0.5, 'z', 16], [0.075, 0.2, 0.32]),
      ring('iron', [0.074, 0.014, 'z', 16], [0.075, 0.2, 0.565]),
    rod('seam', [0.058, 0.058, 0.012, 'z', 14], [0.075, 0.2, 0.572]),
    // Hammers.
    box('steel', [0.03, 0.08, 0.03], [0.06, 0.28, -0.09], { turn: [-0.5, 0, 0] })),
  // Jubilee clips and wire.
  ...[0.16, 0.34].map((z) => box('steel', [0.3, 0.02, 0.03], [0, 0.275, z])),
  ...[0.16, 0.34].map((z) => box('steel', [0.3, 0.02, 0.03], [0, 0.125, z])),
  ...Array.from({ length: 4 }, (_, i) => tube('copper', [[-0.15, 0.2, 0.22 + i * 0.022], [0, 0.285, 0.225 + i * 0.022],
    [0.15, 0.2, 0.22 + i * 0.022]], 0.007)),
  // A tin of loose ends to fire out of it.
  rod('kTin', [0.07, 0.07, 0.13, 'y', 16], [0, 0.32, 0.0]), ring('steel', [0.07, 0.007, 'y', 16], [0, 0.385, 0.0]),
  ...[[-0.02, 0.01, 0.5], [0.03, -0.02, -0.4], [0, 0.035, 0.1]].map(([x, z, lean]) => (
    rod('steel', [0.01, 0.01, 0.12, 'y', 6], [x, 0.41, z], { turn: [lean, 0, lean] }))),
  row(4, [0.045, 0, 0], rod('kRed', [0.017, 0.017, 0.07, 'y', 10], [0, 0.11, -0.03])),
];

export default (mounts) => guns(mounts, { shape });
