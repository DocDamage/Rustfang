// The hull. Nose plate and middle become his chest, the belly his hips, the engine his back, and the side armour the
// two pairs of big square plates he is known by. All of it is thick in front. Behind, there is a fan.
import { band, chain } from '../../parts/fittings.js';
import { box, lathe, loft, orbit, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;
const SLOPE = 0.44; // how far the nose plate leans back

/** Overlapping strips laced together, going down the slope. `n` of them, `w` wide, `long` metres in all. */
export const lames = (n, w, long, { color = 'body', shrink = 0 } = {}) => Array.from({ length: n }, (_, i) => {
  const step = long / n;
  const z = -long / 2 + step * (i + 0.5);
  const wide = w * (1 - shrink * (i / n));
  return [
    box(i % 2 ? 'shade' : color, [wide, 0.07, step * 1.16], [0, 0.012 * (n - i), z],
      { turn: [0.07, 0, 0], cut: 0.018 }),
    row(Math.round(wide / 0.17), [0.17, 0, 0], box('cord', [0.03, 0.016, step * 0.42],
      [0, 0.042 + 0.012 * (n - i), z - step * 0.12], { turn: [0.07, 0, 0], cut: 0 })),
  ];
});

const GLACIS = [
  // A slab first, and the lamellae on top of the slab.
  loft('shade', [[-0.62, 0.64, -0.2, 0.0], [0.1, 0.66, -0.24, 0.0], [0.56, 0.56, -0.2, -0.03], [0.68, 0.46, -0.14,
    -0.08]]
    .map(([z, w, low, top]) => [z, [[-w, low], [w, low], [w, top], [-w, top]]])),
  ...lames(5, 1.26, 1.14, { shrink: 0.16 }),
  // The boss in the middle: a shell case, turned down, with his crest on it.
  lathe('gold', [[0, 0.05], [0.13, 0.05], [0.17, 0.03], [0.19, 0], [0, 0]], 'y', [0, 0.1, -0.1], { sides: 20 }),
  box('black', [0.24, 0.012, 0.24], [0, 0.155, -0.1], { cut: 0, decal: 'warCrest' }),
  box('hazard', [1.1, 0.03, 0.09], [0, 0.03, 0.53], { turn: [0.2, 0, 0], cut: 0.01 }),
  twin(tube('steel', [[0.4, -0.06, 0.6], [0.4, -0.02, 0.78], [0.3, -0.02, 0.78], [0.3, -0.06, 0.6]], 0.03,
    { sides: 7 }),
    // Blackout lamps, one lens each, hooded.
    rod('black', [0.085, 0.085, 0.14, 'z', 14], [0.5, 0.1, 0.42]),
    lathe('amber', [[0, 0.02], [0.05, 0.015], [0.07, 0], [0, 0]], 'z', [0.5, 0.095, 0.49], { glow: true, sides: 12 }),
    box('black', [0.19, 0.03, 0.16], [0.5, 0.19, 0.46], { cut: 0.01 })),
];

const MIDDLE = [
  box('shade', [1.3, 0.6, 1.04], [0, 0, 0], { cut: 0.07 }),
  // The turret ring: teeth, race, and forty bolts of which nineteen are his.
  lathe('steel', [[0.36, 0.05], [0.5, 0.05], [0.54, 0.02], [0.54, 0], [0.36, 0]], 'y', [0, 0.3, -0.06], { sides: 26 }),
  orbit(20, 'y', rod('chrome', [0.016, 0.016, 0.02, 'y', 5], [0, 0.355, 0.43])),
  twin(row(3, [0, 0, 0.3], box('iron', [0.05, 0.5, 0.12], [0.66, 0, 0], { cut: 0.015 })),
    rod('steel', [0.17, 0.2, 0.12, 'x', 16], [0.66, 0.02, -0.16]),
    tube('rubber', [[0.5, 0.3, 0.3], [0.68, 0.34, 0.16], [0.72, 0.2, -0.1]], 0.036, { sides: 6 })),
];

const BELLY = [
  box('black', [0.94, 0.42, 0.78], [0, 0, 0], { cut: 0.06 }),
  row(4, [0, 0, 0.18], box('rubber', [0.99, 0.46, 0.07], [0, 0, 0], { cut: 0.02 })),
  twin(lathe('iron', [[0, 0.1], [0.17, 0.1], [0.25, 0.04], [0.25, -0.14], [0, -0.14]], 'x', [0.48, -0.02, 0.26],
    { sides: 16 }), rod('gold', [0.08, 0.08, 0.03, 'x', 8], [0.6, -0.02, 0.26]),
  tube('cable', [[0.3, 0.22, -0.3], [0.52, 0.2, -0.1], [0.46, 0.12, 0.2]], 0.024, { sides: 5 })),
  // An escape hatch. It opens outward, and only once.
  lathe('steel', [[0, -0.05], [0.16, -0.05], [0.19, -0.02], [0.19, 0], [0, 0]], 'y', [0, -0.21, -0.06], { sides: 16 }),
];

const ENGINE = [
  box('shade', [1.28, 0.52, 0.92], [0, -0.04, 0], { cut: 0.06 }),
  box('black', [1.1, 0.06, 0.74], [0, 0.23, 0.02], { cut: 0.012 }),
  // Louvres, and the fan under them. This is the part he would rather nobody looked at.
  row(7, [0, 0, 0.1], box('steel', [0.42, 0.02, 0.085], [-0.29, 0.275, 0.02], { turn: [0.5, 0, 0], cut: 0 })),
  lathe('iron', [[0.24, 0.05], [0.28, 0.05], [0.28, 0], [0.24, 0]], 'y', [0.29, 0.25, 0.02], { sides: 22 }),
  ...Array.from({ length: 6 }, (_, i) => box('steel', [0.07, 0.014, 0.21], [0.29 + Math.sin(i * 1.047) * 0.12, 0.27,
    0.02 + Math.cos(i * 1.047) * 0.12], { turn: [0, i * 1.047, 0.35], cut: 0 })),
  rod('ember', [0.05, 0.05, 0.03, 'y', 10], [0.29, 0.28, 0.02], { glow: true }),
  twin(rod('rusty', [0.13, 0.13, 0.62, 'x', 16], [0.34, 0.02, -0.55]), band('black', 0.13, 0.05, 'x', [0.2, 0.02,
    -0.55]),
    band('black', 0.13, 0.05, 'x', [0.5, 0.02, -0.55]), box('steel', [0.05, 0.2, 0.12], [0.36, -0.1, -0.47])),
  box('hazard', [1.1, 0.07, 0.02], [0, -0.22, -0.465], { cut: 0 }),
  chain(5, 0, -0.05, -0.68, 'iron'),
];

const EXHAUST = [
  tube('rusty', [[0, -0.02, 0.24], [0, 0.02, 0], [0, 0.02, -0.2]], 0.085, { sides: 12 }),
  lathe('black', [[0.085, 0.12], [0.12, 0.1], [0.125, -0.12], [0.085, -0.14]], 'z', [0, 0.02, -0.04], { sides: 14 }),
  row(4, [0, 0, 0.055], box('rusty', [0.2, 0.2, 0.016], [0, 0.02, -0.05], { cut: 0 })),
  lathe('seam', [[0, 0.004], [0.07, 0.004], [0.07, 0], [0, 0]], 'z', [0, 0.02, -0.205], { sides: 12,
    turn: [Math.PI, 0, 0] }),
];

/** A corner of plate: `long` metres of side armour, and the track guard it hangs from. */
const corner = (long, tall, deep, plates, back) => {
  const step = long / plates;
  return [
    box('shade', [deep, 0.09, long], [-deep / 2, 0.02, 0], { cut: 0.02 }),
    box('black', [deep * 0.94, 0.05, long * 0.96], [-deep / 2, -0.04, 0], { cut: 0 }),
    ...Array.from({ length: plates }, (_, i) => {
      const z = -long / 2 + step * (i + 0.5);
      return [
        box(i % 2 ? 'shade' : 'body', [0.07, tall, step * 1.13], [0.03 + 0.012 * (back ? plates - i : i),
          0.03 - tall / 2,
          z], { turn: [0, back ? -0.05 : 0.05, 0], cut: 0.02 }),
        row(3, [0, tall * 0.27, 0], box('cord', [0.016, 0.03, step * 0.4], [0.074 + 0.012 * (back ? plates - i : i),
          0.03 - tall / 2, z - step * 0.12], { turn: [0, back ? -0.05 : 0.05, 0], cut: 0 })),
      ];
    }),
    row(3, [0, 0, long * 0.4], rod('steel', [0.03, 0.03, 0.1, 'z', 8], [0.0, 0.07, 0])),
  ];
};

const SODE = [
  corner(1.2, 0.56, 0.5, 4, false),
  box('black', [0.012, 0.2, 0.92], [0.13, -0.44, 0.0], { cut: 0, decal: 'warName' }),
  // A spare link, a shovel, and the tow cable.
  box('black', [0.3, 0.05, 0.14], [-0.25, 0.09, 0.34], { cut: 0.01 }), box('steel', [0.28, 0.05, 0.03],
    [-0.25, 0.11, 0.34], { cut: 0 }),
  tube('steel', [[-0.4, 0.08, -0.5], [-0.42, 0.09, 0], [-0.3, 0.09, 0.2], [-0.12, 0.09, 0.1], [-0.1, 0.08, -0.4]], 0.02,
    { sides: 5 }),
];

const HAIDATE = [
  corner(1.02, 0.52, 0.46, 3, true),
  box('black', [0.012, 0.18, 0.46], [0.13, -0.42, 0.1], { cut: 0, decal: 'warTally' }),
  // Jerrycans, strapped down.
  row(2, [0, 0, 0.3], box('drab', [0.32, 0.12, 0.25], [-0.22, 0.12, -0.1], { cut: 0.03 })),
  row(2, [0, 0, 0.3], box('black', [0.34, 0.13, 0.03], [-0.22, 0.12, -0.1], { cut: 0 })),
];

/** The front end of the track guard. Later on, a kneecap. */
const FENDER = [
  loft('body', [[-0.26, 0.23, -0.02, 0.1], [0.02, 0.25, -0.04, 0.1], [0.24, 0.24, -0.14, -0.02], [0.34, 0.22, -0.24,
    -0.13]]
    .map(([z, w, low, top]) => [z, [[-w, low], [w, low], [w, top], [-w, top]]])),
  box('hazard', [0.4, 0.03, 0.09], [0, -0.09, 0.3], { turn: [0.85, 0, 0], cut: 0.008 }),
  box('shade', [0.3, 0.06, 0.26], [0, 0.12, -0.1], { cut: 0.02 }),
  twin(rod('chrome', [0.02, 0.02, 0.03, 'y', 6], [0.18, 0.11, 0.0])),
];

/** Mines, in the rack they came in, at the back where he can reach them. */
const MINE_POD = [
  box('black', [0.44, 0.3, 0.46], [0, 0, 0], { cut: 0.03 }), box('body', [0.47, 0.06, 0.5], [0, 0.16, 0],
    { cut: 0.02 }),
  row(2, [0, 0.14, 0], rod('rusty', [0.17, 0.17, 0.09, 'y', 14], [0, -0.04, -0.17])),
  row(2, [0, 0.14, 0], rod('gold', [0.05, 0.05, 0.11, 'y', 8], [0, -0.04, -0.17])),
  box('hazard', [0.42, 0.05, 0.02], [0, -0.12, -0.245], { cut: 0 }),
];

export const HULL_PARTS = [
  { name: 'glacis', shape: GLACIS, car: { p: [0, 0.94, 1.66], r: [SLOPE, 0, 0] },
    bone: 'chest', bot: { p: [0, -0.24, 0.44], r: [UP - 0.16, 0, 0] }, delay: 0.02 },
  { name: 'hullMiddle', shape: MIDDLE, car: { p: [0, 0.64, 0.62] },
    bone: 'chest', bot: { p: [0, -0.16, 0.04], r: [UP, 0, 0] }, delay: 0 },
  { name: 'belly', shape: BELLY, car: { p: [0, 0.52, -0.32] },
    bone: 'pelvis', bot: { p: [0, 0.1, -0.02], r: [UP, 0, 0] }, delay: 0.06 },
  { name: 'engine', shape: ENGINE, car: { p: [0, 0.7, -1.3] },
    bone: 'chest', bot: { p: [0, -0.14, -0.52], r: [-UP, 0, 0] }, delay: 0.08 },
  { name: 'jet', mirror: true, shape: EXHAUST, car: { p: [0.44, 0.92, -1.86] },
    bone: 'chest', bot: { p: [0.4, -0.66, -0.68], r: [-UP * 0.8, 0, 0] }, delay: 0.12 },
  { name: 'sode', mirror: true, shape: SODE, car: { p: [1.21, 0.95, 0.42] },
    bone: 'upperArm', bot: { p: [0.36, -0.4, 0.26], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'haidate', mirror: true, shape: HAIDATE, car: { p: [1.18, 0.93, -0.74] },
    bone: 'thigh', bot: { p: [0.33, -0.4, 0.26], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'fender', mirror: true, shape: FENDER, car: { p: [0.95, 0.88, 1.42] },
    bone: 'calf', bot: { p: [0, -0.02, 0.3], r: [UP, 0, 0] }, delay: 0.22 },
  { name: 'minePod', mirror: true, shape: MINE_POD, car: { p: [0.94, 0.95, -1.55] },
    bone: 'pelvis', bot: { p: [0.52, 0.08, -0.4] }, delay: 0.18 },
];
