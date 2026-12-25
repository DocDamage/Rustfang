// Bigger than any bear. The jaws stand open on the bumper and round the fists.
import { arc, box, plate, ring, rod, row, tube } from '../../parts/pieces.js';
import { fronts } from './fronts.js';

const X = -0.21;
const TOOTH = [[-0.032, 0], [0.032, 0], [0, 0.11]];

/** One quarter of the jaws: a bar bent from the seam to the hinge, with teeth along it. `up` is 1 or -1. */
const jaw = (up) => {
  const bar = arc(X, 0, 0.36, 90, 12, 5).map(([x, y]) => [x, (y - 0.12) * up * 0.95, 0.04 + y * 0.42]);
  return [
    tube('steel', bar, 0.026),
    bar.slice(0, -1).map(([x, y, z], i) => plate('kSaw', TOOTH, [0.02, 0.004, 'z'], [x + 0.01, y, z + 0.01],
      { turn: [up * 1.15, 0, -i * 0.2 * up] })),
  ];
};

const base = [
  box('kRust', [0.41, 0.09, 0.05], [0, 0, -0.03]), box('iron', [0.4, 0.38, 0.03], [0, 0, -0.07]),
  row(2, [0.3, 0, 0], rod('chrome', [0.02, 0.02, 0.03, 'z', 6], [0, 0, 0.005])),
];

const inner = [
  base, jaw(1), jaw(-1),
  // Half of the plate you should not have stepped on.
  rod('brass', [0.09, 0.09, 0.02, 'z', 18], [X + 0.1, 0, 0.05]),
    rod('seam', [0.02, 0.02, 0.03, 'z', 8], [X + 0.1, 0, 0.055]),
  rod('steel', [0.04, 0.04, 0.12, 'y', 10], [0.16, 0, 0.03]),
];

const outer = [
  base,
  // A bent leaf spring on each arm of the trap.
  ...[1, -1].map((up) => tube('spring', [[-0.18, 0.02 * up, 0.03], [-0.02, 0.1 * up, 0.12], [0.12, 0.08 * up, 0.13],
    [0.18, 0.01 * up, 0.04]], 0.024)),
  ring('steel', [0.05, 0.018, 'x', 14], [-0.17, 0, 0.04]), ring('steel', [0.05, 0.018, 'x', 14], [0.17, 0, 0.04]),
  // The chain that was supposed to hold it, and its tag.
  ...Array.from({ length: 6 }, (_, i) => ring('iron', [0.03, 0.01, i % 2 ? 'x' : 'z', 10],
    [0.12 - Math.sin(i * 0.5) * 0.03, -0.1 - i * 0.042, 0.02])),
  box('brass', [0.07, 0.1, 0.012], [0.09, -0.37, 0.02]),
  row(3, [0.13, 0, 0], plate('kSaw', TOOTH, [0.02, 0.004, 'z'], [0, 0.19, -0.03], { turn: [0.5, 0, 0] })),
];

export default (mounts) => fronts(mounts, { inner, outer });
