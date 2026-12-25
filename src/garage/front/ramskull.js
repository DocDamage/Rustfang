// The skull of something that never stopped running into things. Its two halves meet in the middle of the bumper.
import { arc, box, lathe, loft, ring, rod, row, tube } from '../../parts/pieces.js';
import { fronts } from './fronts.js';

// Everything on this half starts from the seam, at x = -0.21.
const X = -0.21;
const slice = (z, wide, top, low) => [z, [[X, top], [X + wide * 0.6, top - 0.02], [X + wide, top - 0.1],
  [X + wide * 0.92, low + 0.08], [X + wide * 0.45, low], [X, low]]];

const half = [
  loft('kBone', [slice(-0.1, 0.34, 0.26, -0.1), slice(0.02, 0.4, 0.28, -0.08), slice(0.12, 0.3, 0.2, -0.12),
    slice(0.24, 0.2, 0.08, -0.18), slice(0.33, 0.17, -0.02, -0.21)]),
  // Eye socket, nostril and the cracks between them.
  lathe('seam', [[0, 0.03], [0.07, 0.025], [0.088, 0], [0, 0]], 'z', [X + 0.24, 0.1, 0.1], { turn: [-0.2, 0.75, 0] }),
  ring('kBone', [0.092, 0.022, 'z', 16], [X + 0.24, 0.1, 0.105], { turn: [-0.2, 0.75, 0] }),
  rod('ember', [0.026, 0.026, 0.02, 'z', 10], [X + 0.25, 0.1, 0.135], { glow: true, turn: [-0.2, 0.75, 0] }),
  box('seam', [0.06, 0.1, 0.03], [X + 0.05, -0.05, 0.325], { turn: [-0.35, 0.2, 0.25] }),
  tube('seam', [[X + 0.03, 0.24, 0.1], [X + 0.1, 0.17, 0.155], [X + 0.05, 0.1, 0.21]], 0.007),
  // Teeth.
  row(3, [0.055, 0, -0.01], box('kBone', [0.045, 0.07, 0.05], [X + 0.08, -0.235, 0.27], { taper: [1.2, 1.1, 0] })),
  // Strapped down with iron.
  box('iron', [0.3, 0.05, 0.03], [X + 0.18, 0.2, -0.1]), box('iron', [0.36, 0.3, 0.04], [X + 0.2, 0.05, -0.13]),
  row(2, [0.18, 0, 0], rod('chrome', [0.018, 0.018, 0.02, 'z', 6], [X + 0.17, 0.2, -0.08])),
];

/** A horn that curls out, back and forward again. */
const curl = arc(0, 0, 0.17, 150, -150, 9).map(([y, z], i) => [-0.12 + i * 0.03, y + 0.05, z + 0.02]);
const horn = [
  curl.slice(0, -1).map((from, i) => tube('kHorn', [from, curl[i + 1]], 0.075 - i * 0.0068)),
  curl.slice(1, -1).map((at, i) => rod('kBone', [0.077 - i * 0.0068, 0.077 - i * 0.0068, 0.012, 'x', 10], at)),
  rod('brass', [0.075, 0.09, 0.05, 'x', 14], [-0.14, curl[0][1], curl[0][2]]),
  box('iron', [0.4, 0.34, 0.04], [0, 0.03, -0.17]), box('steel', [0.06, 0.4, 0.05], [-0.16, 0.03, -0.15]),
  row(2, [0, 0.3, 0], rod('chrome', [0.018, 0.018, 0.02, 'z', 6], [-0.16, 0.03, -0.12])),
];

export default (mounts) => fronts(mounts, { inner: half, outer: horn });
