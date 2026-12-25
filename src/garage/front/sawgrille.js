// A radiator grille with circular saws where the badge should be.
import { box, lathe, orbit, plate, rod, row } from '../../parts/pieces.js';
import { fronts } from './fronts.js';

const TOOTH = [[-0.022, 0], [0.026, 0], [0.034, 0.05]];

const blade = (r) => [
  rod('kSaw', [r, r, 0.014, 'x', 28]),
  orbit(18, 'x', plate('kSaw', TOOTH, [0.013, 0, 'x'], [0, r - 0.012, 0])),
  rod('kRed', [r * 0.5, r * 0.5, 0.018, 'x', 24]),
  rod('iron', [r * 0.26, r * 0.26, 0.05, 'x', 14]), rod('chrome', [r * 0.12, r * 0.12, 0.07, 'x', 6]),
  orbit(4, 'x', rod('seam', [0.018, 0.018, 0.02, 'x', 8], [0, r * 0.7, 0])),
];

const frame = [
  box('iron', [0.41, 0.05, 0.1], [0, 0.2, 0]), box('iron', [0.41, 0.05, 0.1], [0, -0.2, 0]),
  box('kPlate', [0.4, 0.36, 0.02], [0, 0, -0.07]),
  row(2, [0.38, 0, 0], box('chrome', [0.035, 0.42, 0.11])),
  row(5, [0.07, 0, 0], box('chrome', [0.016, 0.36, 0.05], [0, 0, -0.03])),
  row(4, [0.11, 0, 0], rod('steel', [0.013, 0.013, 0.02, 'z', 6], [0, 0.2, 0.052])),
  row(4, [0.11, 0, 0], rod('steel', [0.013, 0.013, 0.02, 'z', 6], [0, -0.2, 0.052])),
  // The shaft the blades turn on.
  rod('steel', [0.022, 0.022, 0.4, 'x', 10], [0, 0, 0.06]),
];

const saws = (on) => [-0.1, 0.1].map((x, i) => (
  { on, p: [x, 0, 0.06], whirl: ['x', i ? 1.7 : -1.4], shape: blade(i ? 0.19 : 0.16) }));

export default (mounts) => fronts(mounts, {
  inner: [frame, box('kRed', [0.12, 0.05, 0.03], [-0.15, 0.24, 0.01])],
  outer: [frame, plate('body', [[-0.05, 0.22], [0.17, 0.22], [0.17, 0.27], [0.02, 0.3]], [0.08, 0.01, 'z'])],
  spins: [...saws('inner'), ...saws('outer')],
});
