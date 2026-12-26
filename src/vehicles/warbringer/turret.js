// The turret: two cheeks that become his shoulders, a helmet for a cupola, the gun, and everything bolted on behind.
// Whatever is marked `turret` turns with it on the tank; `gun` also goes up and down.
import { band, bar } from '../../parts/fittings.js';
import { ram } from '../../parts/mechanics.js';
import { box, lathe, loft, orbit, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

const CHEEK = [
  // Slab-sided, and sloped where it matters.
  loft('body', [[-0.7, 0.24, -0.2, 0.1], [-0.5, 0.29, -0.23, 0.2], [0.2, 0.3, -0.24, 0.22], [0.56, 0.24, -0.22, 0.08],
    [0.74, 0.16, -0.18, -0.04]].map(([z, w, low, top]) => [z, [[-0.26, low], [w, low], [w * 0.8, top], [-0.26, top]]])),
  box('black', [0.5, 0.08, 1.3], [0, -0.24, 0], { cut: 0.02 }),
  // Bolt-on brick armour over the front half only. The back half was not in the budget.
  ...[0, 1, 2].map((i) => box('shade', [0.05, 0.2, 0.25], [0.29, 0.0, 0.42 - i * 0.28], { cut: 0.02,
    turn: [0, i ? 0 : 0.3, 0.12] })),
  ...[0, 1, 2].map((i) => rod('chrome', [0.016, 0.016, 0.03, 'x', 6], [0.32, 0.05, 0.42 - i * 0.28])),
  box('shade', [0.42, 0.05, 0.36], [-0.02, 0.15, 0.46], { turn: [0.36, 0, 0], cut: 0.02 }),
  // Smoke pots and a grab rail.
  row(3, [0, 0, 0.11], rod('black', [0.045, 0.045, 0.16, 'z', 10], [0.32, 0.06, -0.38], { turn: [-0.5, 0.5, 0] })),
  tube('steel', [[0.27, 0.14, -0.62], [0.33, 0.17, -0.6], [0.33, 0.17, -0.2], [0.27, 0.14, -0.18]], 0.016,
    { sides: 5 }),
];

const BUSTLE = [
  box('shade', [0.56, 0.44, 0.92], [0, 0, 0], { cut: 0.04 }),
  box('black', [0.6, 0.36, 0.05], [0, 0, -0.47], { cut: 0.015 }),
  // Ready rounds, noses out, in case anybody asks what he carries.
  ...[-0.17, 0, 0.17].map((x) => [rod('gold', [0.062, 0.062, 0.1, 'z', 12], [x, -0.04, -0.5]),
    rod('copper', [0.02, 0.02, 0.03, 'z', 8], [x, -0.04, -0.56])]),
  rod('iron', [0.13, 0.15, 0.14, 'y', 14], [0, 0.26, -0.26]),
  orbit(6, 'y', rod('chrome', [0.014, 0.014, 0.03, 'y', 5], [0, 0.34, 0.1])).map((p) => (
    { ...p, spin: undefined, at: [Math.sin(p.spin[1]) * 0.12, 0.34, -0.26 + Math.cos(p.spin[1]) * 0.12] })),
];

const MANTLET = [
  loft('black', [[-0.18, 0.42, 0.19], [0.06, 0.4, 0.2], [0.2, 0.28, 0.14]].map(([z, w, h]) => (
    [z, [[-w, -h], [w, -h], [w * 0.92, h], [-w * 0.92, h]]]))),
  lathe('steel', [[0.2, 0.12], [0.25, 0.08], [0.27, 0], [0.2, 0]], 'z', [0, 0, 0.17], { sides: 20 }),
  row(4, [0.2, 0, 0], rod('chrome', [0.02, 0.02, 0.03, 'z', 6], [0, 0.15, 0.12])),
  box('gold', [0.5, 0.05, 0.03], [0, -0.15, 0.13], { cut: 0.01 }),
  box('black', [0.62, 0.13, 0.012], [0, 0.0, 0.33], { cut: 0, decal: 'warFront' }),
];

/** The breech end: recoil cylinders, a jacket, and the hinge that is his elbow. */
const SLEEVE = [
  lathe('shade', [[0.15, 0.5], [0.21, 0.48], [0.23, 0.3], [0.23, -0.3], [0.26, -0.36], [0.26, -0.5], [0.12, -0.5],
    [0.12, 0.46]], 'z', [0, 0, 0], { sides: 18 }),
  band('gold', 0.232, 0.05, 'z', [0, 0, 0.36], 18), band('black', 0.232, 0.08, 'z', [0, 0, 0.02], 18),
  twin(ram(0.2, 0.17, -0.42, 0.52, 0.06), ram(0.27, -0.06, -0.36, 0.44, 0.045)),
  box('body', [0.3, 0.07, 0.72], [0, 0.25, -0.04], { taper: [0.8, 0.95, 0], cut: 0.02 }),
  row(5, [0, 0, 0.13], box('seam', [0.18, 0.014, 0.05], [0, 0.288, -0.04], { cut: 0 })),
  box('hazard', [0.2, 0.012, 0.1], [0, 0.29, 0.32], { cut: 0 }),
  box('iron', [0.24, 0.24, 0.16], [0, 0, -0.52], { cut: 0.03 }),
  rod('steel', [0.1, 0.1, 0.44, 'x', 14], [0, 0, -0.42]),
];

/** The gun itself. `recoils`: the whole of this slides back into the sleeve. */
const BARREL = [
  lathe('black', [[0.075, 0.78], [0.125, 0.78], [0.13, 0.3], [0.14, -0.2], [0.145, -0.8], [0.075, -0.8], [0.075, 0.78]],
    'z', [0, 0, 0], { sides: 18 }),
  rod('seam', [0.074, 0.074, 1.5, 'z', 12]), band('steel', 0.145, 0.05, 'z', [0, 0, 0.1], 16),
  // The fume extractor, and a brake with four ports. Also the thing he punches people with.
  lathe('body', [[0.13, 0.17], [0.19, 0.12], [0.2, 0], [0.19, -0.12], [0.13, -0.17]], 'z', [0, 0, 0.32], { sides: 18 }),
  lathe('steel', [[0.08, 0.2], [0.2, 0.2], [0.235, 0.15], [0.235, -0.15], [0.2, -0.19], [0.12, -0.2]], 'z',
    [0, 0, 0.86], { sides: 18 }),
  twin(row(2, [0, 0, 0.15], box('seam', [0.03, 0.17, 0.085], [0.23, 0, 0.86], { cut: 0 }))),
  row(2, [0, 0, 0.15], box('seam', [0.17, 0.485, 0.085], [0, 0, 0.86], { cut: 0 })),
  band('gold', 0.237, 0.045, 'z', [0, 0, 0.86], 18),
  // Knuckles, welded on.
  orbit(4, 'z', box('iron', [0.12, 0.09, 0.16], [0, 0.235, 0.98], { cut: 0.025, taper: [0.7, 0.8, 0] }), Math.PI / 4),
  lathe('seam', [[0, 0.002], [0.078, 0.002], [0.078, 0], [0, 0]], 'z', [0, 0, 1.055], { sides: 14 }),
];

/** Two machine guns and a box of belts, over the left cheek. On him, a gauntlet that never stops. */
const COAX = [
  box('shade', [0.3, 0.2, 0.5], [0, 0, -0.12], { cut: 0.03 }), box('drab', [0.2, 0.18, 0.26], [0.0, 0.14, -0.18],
    { cut: 0.02 }),
  twin(rod('black', [0.05, 0.05, 0.5, 'z', 12], [0.08, 0.0, 0.36]), rod('steel', [0.026, 0.026, 0.24, 'z', 8],
    [0.08, 0.0, 0.68]),
  row(4, [0, 0, 0.1], band('steel', 0.05, 0.03, 'z', [0.08, 0, 0.36], 10)),
  lathe('steel', [[0.03, 0.05], [0.045, 0.04], [0.045, -0.04], [0.03, -0.05]], 'z', [0.08, 0, 0.78], { sides: 10 })),
  tube('gold', [[0.1, 0.2, -0.1], [0.2, 0.16, 0.0], [0.17, 0.02, 0.06]], 0.035, { sides: 5 }),
];

/** Six tubes a side: the shoulder rockets, with lids. */
const ROCKET_POD = [
  box('shade', [0.44, 0.34, 0.56], [0, 0, 0], { cut: 0.035 }),
  box('black', [0.38, 0.28, 0.03], [0, 0, 0.28], { cut: 0 }),
  ...[-0.12, 0, 0.12].flatMap((x) => [-0.07, 0.07].map((y) => [rod('steel', [0.056, 0.056, 0.03, 'z', 12], [x, y,
    0.29]),
    lathe('gold', [[0, 0.07], [0.028, 0.03], [0.042, 0], [0, 0]], 'z', [x, y, 0.29], { sides: 10 })])),
  box('hazard', [0.46, 0.05, 0.12], [0, 0.17, 0.12], { cut: 0.008 }), box('body', [0.05, 0.3, 0.44], [0.23, 0, -0.02],
    { cut: 0.015 }),
  rod('iron', [0.06, 0.08, 0.14, 'y', 10], [0, -0.22, -0.06]),
];

const MAST = [
  // Telescoping pole with everything he knows at the top of it.
  rod('iron', [0.07, 0.08, 0.5, 'y', 12], [0, 0.25, 0]), rod('steel', [0.045, 0.045, 0.7, 'y', 10], [0, 0.8, 0]),
  band('gold', 0.07, 0.05, 'y', [0, 0.48, 0], 12),
  bar('steel', [0, 1.12, 0], [0.56, 1.12, 0], 0.024, 6), bar('steel', [0, 0.4, 0], [0.5, 0.4, 0], 0.016, 5),
  tube('cable', [[0.05, 0.1, 0.05], [0.08, 0.5, 0.04], [0.05, 1.05, 0.05]], 0.014, { sides: 4 }),
  // A dish, a lens, and something that blinks.
  box('black', [0.22, 0.13, 0.18], [0, 1.24, 0], { cut: 0.025 }),
  lathe('ember', [[0, 0.02], [0.03, 0.015], [0.045, 0], [0, 0]], 'z', [0.04, 1.24, 0.09], { glow: true, sides: 10 }),
  rod('steel', [0.012, 0.012, 0.34, 'y', 5], [-0.07, 1.46, 0]), rod('ember', [0.02, 0.02, 0.03, 'y', 6],
    [-0.07, 1.64, 0], { glow: true }),
];

/** The banner is stiff: it is also the antenna. */
const BANNER = [
  box('drab', [0.46, 0.72, 0.025], [0, 0, 0], { cut: 0 }),
  box('drab', [0.46, 0.72, 0.012], [0, 0, 0.016], { cut: 0, decal: 'warBanner' }),
  box('drab', [0.46, 0.72, 0.012], [0, 0, -0.016], { cut: 0, decal: 'warBanner', turn: [0, Math.PI, 0] }),
  box('black', [0.5, 0.03, 0.04], [0, 0.36, 0], { cut: 0 }), box('gold', [0.48, 0.03, 0.035], [0, -0.36, 0],
    { cut: 0 }),
  row(3, [0.17, 0, 0], plate('gold', [[-0.05, 0], [0.05, 0], [0, -0.12]], [0.014, 0, 'z'], [0, -0.375, 0])),
];

export const TURRET_PARTS = [
  { name: 'cheek', mirror: true, turret: true, shape: CHEEK, car: { p: [0.54, 1.28, 0.0] },
    bone: 'chest', bot: { p: [0.74, 0.62, 0.02], r: [0, 0, -0.1] }, delay: 0.06 },
  { name: 'bustle', turret: true, shape: BUSTLE, car: { p: [0, 1.28, -0.56] },
    bone: 'chest', bot: { p: [0, 0.4, -0.5], r: [-0.12, 0, 0] }, delay: 0.1 },
  { name: 'mantlet', turret: 'gun', shape: MANTLET, car: { p: [0, 1.28, 0.6] },
    bone: 'chest', bot: { p: [0, 0.36, 0.44], r: [-0.2, 0, 0] }, delay: 0.04 },
  { name: 'cannonSleeve', turret: 'gun', shape: SLEEVE, car: { p: [0, 1.28, 0.9] },
    bone: 'foreArmR', bot: { p: [0, -0.44, 0], r: [UP, 0, 0] }, delay: 0.12 },
  { name: 'cannonBarrel', turret: 'gun', recoils: 0.42, shape: BARREL, car: { p: [0, 1.28, 1.88] },
    bone: 'handR', bot: { p: [0, 0.18, 0], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'coax', turret: true, shape: COAX, car: { p: [0.5, 1.6, -0.06] },
    bone: 'foreArmL', bot: { p: [0.02, -0.5, 0.3], r: [UP, 0, 0] }, delay: 0.14 },
  { name: 'rocketPod', mirror: true, turret: true, shape: ROCKET_POD, car: { p: [0.62, 1.66, -0.62] },
    bone: 'chest', bot: { p: [0.98, 1.0, -0.3], r: [-0.22, 0, 0] }, delay: 0.2 },
  { name: 'mast', turret: true, shape: MAST, car: { p: [0, 1.56, -0.84] },
    bone: 'chest', bot: { p: [0, 0.5, -0.8], r: [-0.08, 0, 0] }, delay: 0.24 },
  { name: 'banner', turret: true, shape: BANNER, car: { p: [0.3, 2.32, -0.84] },
    bone: 'chest', bot: { p: [0.3, 1.25, -0.86], r: [-0.08, 0, 0] }, delay: 0.26 },
];
