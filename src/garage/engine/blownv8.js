// Eight cylinders, a blower on top of them, and a scoop on top of that.
import { box, lathe, orbit, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { engine } from './engines.js';

const block = [
  box('kRed', [0.3, 0.2, 0.7], [0, 0.1, -0.02], { taper: [1.25, 1, 0] }),
  box('iron', [0.24, 0.05, 0.62], [0, 0.015, 0]),
  twin(
    box('kRed', [0.17, 0.13, 0.66], [0.17, 0.23, -0.02], { turn: [0, 0, -0.75] }),
    box('chrome', [0.13, 0.055, 0.6], [0.235, 0.29, -0.02], { turn: [0, 0, -0.75], cut: 0.018 }),
    row(3, [0, 0, 0.2], rod('steel', [0.012, 0.012, 0.03, 'y', 6], [0.255, 0.32, -0.02], { turn: [0, 0, -0.75] })),
    // Four short pipes a side.
    ...[-0.25, -0.09, 0.07, 0.23].map((z) => tube('kRust',
      [[0.25, 0.19, z], [0.33, 0.17, z - 0.02], [0.36, 0.26, z - 0.06],
      [0.38, 0.4, z - 0.09]], 0.028)),
    ...[-0.25, -0.09, 0.07, 0.23].map((z) => rod('seam', [0.021, 0.021, 0.01, 'y', 8], [0.382, 0.418, z - 0.094])),
    tube('kRed', [[0.21, 0.33, 0.24], [0.13, 0.36, 0.3], [0.07, 0.3, 0.33]], 0.011),
  ),
  // The blower and its ribs.
  box('chrome', [0.25, 0.17, 0.5], [0, 0.36, -0.05], { cut: 0.05 }),
  row(7, [0, 0, 0.065], box('steel', [0.265, 0.15, 0.016], [0, 0.36, -0.05])),
  box('iron', [0.22, 0.05, 0.46], [0, 0.26, -0.05]),
  // The scoop, with three butterflies.
  box('body', [0.27, 0.12, 0.3], [0, 0.5, -0.07], { taper: [0.92, 0.8, -0.03] }),
  box('seam', [0.23, 0.075, 0.02], [0, 0.505, 0.075]),
  row(3, [0.073, 0, 0], rod('brass', [0.031, 0.031, 0.01, 'z', 12], [0, 0.505, 0.087])),
  row(2, [0, 0, 0.2], rod('chrome', [0.013, 0.013, 0.02, 'y', 6], [0, 0.565, -0.08])),
];

const pulley = (r, thick) => [
  lathe('steel', [[0, thick], [r * 0.9, thick], [r, thick * 0.7], [r * 0.86, 0], [r, -thick * 0.7], [r * 0.9, -thick],
    [0, -thick]], 'z'),
  orbit(5, 'z', rod('seam', [r * 0.16, r * 0.16, thick * 2.1, 'z', 8], [0, r * 0.52, 0])),
  rod('chrome', [r * 0.2, r * 0.2, thick * 2.6, 'z', 6]),
];

export default (mounts) => engine(mounts, {
  block: [block,
    twin(box('rubber', [0.012, 0.26, 0.055], [0.083, 0.22, 0.38], { turn: [0, 0, 0.1] })),
    ring('rubber', [0.072, 0.008, 'z', 16], [0, 0.36, 0.38])],
  moving: [{ p: [0, 0.36, 0.38], whirl: ['z', 2.2], shape: pulley(0.07, 0.03) },
    { p: [0, 0.1, 0.38], whirl: ['z', 1.6], shape: pulley(0.095, 0.03) }],
});
