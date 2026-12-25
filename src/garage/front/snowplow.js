// A highway plough: a curled blade in four sections, each with its ribs, hinges and a bitten cutting edge.
import { box, plate, rod, row } from '../../parts/pieces.js';
import { fronts } from './fronts.js';

const CURL = [[0.03, -0.21], [0.11, -0.23], [0.045, -0.11], [0.025, 0.01], [0.055, 0.13], [0.15, 0.22], [0.12, 0.25],
  [0.0, 0.16], [-0.035, 0.02], [-0.015, -0.11]];

const section = [
  plate('kYellow', CURL, [0.41, 0.008, 'x']),
  // Cutting edge, bolted on, with a corner missing.
  box('steel', [0.41, 0.075, 0.025], [0, -0.215, 0.115], { turn: [0.35, 0, 0] }),
  row(4, [0.1, 0, 0], rod('chrome', [0.014, 0.014, 0.02, 'z', 6], [0, -0.2, 0.125])),
  box('kHazard', [0.4, 0.06, 0.012], [0, 0.205, 0.148], { turn: [-0.75, 0, 0] }),
  // Ribs and the push frame behind.
  row(3, [0.17, 0, 0], plate('iron', [[-0.03, -0.18], [-0.02, 0.15], [-0.1, 0.07], [-0.12, -0.1]], [0.03, 0.005, 'x'])),
  rod('steel', [0.025, 0.025, 0.4, 'x', 10], [0, 0.06, -0.09]),
  rod('steel', [0.025, 0.025, 0.4, 'x', 10], [0, -0.1, -0.1]),
];

export default (mounts) => fronts(mounts, {
  inner: [section,
    // The hinge the two halves share.
    rod('iron', [0.035, 0.035, 0.34, 'y', 10], [-0.2, -0.01, -0.05]),
    row(3, [0, 0.12, 0], rod('chrome', [0.045, 0.045, 0.03, 'y', 10], [-0.2, -0.01, -0.05]))],
  outer: [section,
    // A marker flag, so that nobody misses the edge.
    rod('kHazard', [0.012, 0.012, 0.36, 'y', 8], [0.17, 0.34, 0.06]),
    box('kRed', [0.1, 0.07, 0.01], [0.12, 0.47, 0.06]),
    rod('amber', [0.03, 0.03, 0.03, 'z', 12], [0.12, 0.13, 0.09], { glow: true }),
    rod('iron', [0.04, 0.04, 0.025, 'z', 12], [0.12, 0.13, 0.068])],
});
