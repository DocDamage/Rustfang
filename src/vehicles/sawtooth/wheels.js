// Wheels that are half tyre, half circular saw: a toothed blade runs round the middle of the tread.
// Axles lie along X and both faces are finished, because the robot shows either side.
import { box, lathe, orbit, plate, rod, twin } from '../../parts/pieces.js';
import { tyre } from '../../parts/wheels.js';

const tooth = (reach, long, thick) => plate('chrome',
  [[-long * 0.5, -0.02], [long * 0.5, -0.02], [long * 0.62, reach], [long * 0.2, reach * 0.62]], [thick, 0, 'x']);

/** One side: dish, blade-shaped spokes, a big sprocket and the hub. */
const face = (rim, h, teeth, cogs) => [
  lathe('seam', [[0, h * 0.3], [rim * 0.95, h * 0.3], [rim * 0.95, h * 0.1], [0, h * 0.1]], 'x', [0, 0, 0],
    { sides: 20 }),
  orbit(7, 'x', plate('steel', [[-0.03, rim * 0.2], [0.045, rim * 0.2], [rim * 0.52, rim * 0.78],
    [rim * 0.24, rim * 0.92]],
    [0.03, 0.007, 'x'], [h * 0.5, 0, 0])),
  // The sprocket: a bright toothed ring with drilled holes, bolted to a carrier.
  lathe('chrome', [[rim * 0.5, h * 0.86], [rim * 0.74, h * 0.86], [rim * 0.74, h * 0.7], [rim * 0.5, h * 0.7],
    [rim * 0.5, h * 0.86]], 'x', [0, 0, 0], { sides: 24 }),
  orbit(cogs, 'x', plate('chrome', [[-0.02, 0], [0.02, 0], [0.024, 0.04], [0.004, 0.026]], [h * 0.14, 0, 'x'],
    [h * 0.78, rim * 0.72, 0])),
  orbit(cogs / 2, 'x', rod('seam', [0.012, 0.012, 0.006, 'x', 6], [h * 0.865, rim * 0.62, 0])),
  orbit(3, 'x', box('body', [0.03, rim * 0.46, 0.06], [h * 0.72, rim * 0.34, 0], { taper: [1, 0.6, 0], cut: 0.008 })),
  lathe('chrome', [[0, h + teeth], [rim * 0.12, h + teeth * 0.7], [rim * 0.2, h * 0.9], [rim * 0.27, h * 0.8],
    [rim * 0.27, h * 0.4], [0, h * 0.4]], 'x', [0, 0, 0], { sides: 14 }),
  orbit(5, 'x', rod('steel', [0.011, 0.011, 0.022, 'x', 6], [h * 0.86, rim * 0.21, 0])),
];

/** `radius` is measured to the tips of the saw teeth. */
export function bladeWheel(radius, width, { count = 22, cogs = 18, blocks = 20 } = {}) {
  const reach = radius * 0.1;
  const tread = radius - reach;
  const h = width / 2;
  const rim = tread * 0.64;
  return [
    tyre(tread, width, rim, blocks),
    rod('iron', [tread + 0.007, tread + 0.007, width * 0.24, 'x', 26]),
    orbit(count, 'x', { ...tooth(reach, (tread * 5.2) / count, Math.min(0.05, width * 0.16)), at: [0, tread, 0] }),
    lathe('chrome', [[rim * 0.92, h * 0.96], [rim + 0.014, h * 0.96], [rim + 0.014, -h * 0.96], [rim * 0.92, -h * 0.96],
      [rim * 0.92, h * 0.96]], 'x', [0, 0, 0], { sides: 24 }),
    twin(...face(rim, h, 0.03, cogs)),
  ];
}
