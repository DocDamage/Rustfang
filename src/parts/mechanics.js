// Working parts every robot shares: joints, rams, springs, hoses and hands.
import { box, lathe, ring, rod, row, tube, twin } from './pieces.js';

/** A round joint across the limb with capped, bolted ends. */
export const joint = (radius, width, z) => [
  rod('iron', [radius, radius, width, 'x', 18], [0, 0, z]),
  twin(lathe('chrome', [[0, 0.05], [radius * 0.45, 0.045], [radius * 0.6, 0.02], [radius * 0.86, 0.02],
    [radius * 0.92, 0], [0, 0]], 'x', [width / 2, 0, z], { sides: 18 }),
  rod('steel', [radius * 1.08, radius * 1.08, width * 0.16, 'x', 18], [width * 0.34, 0, z])),
];

/** A hydraulic ram lying along Z: fat cylinder, thin polished rod. */
export const ram = (x, y, from, to, radius) => {
  const middle = from + (to - from) * 0.55;
  return [
    rod('iron', [radius, radius, middle - from, 'z', 12], [x, y, (from + middle) / 2]),
    ring('steel', [radius, radius * 0.22, 'z', 12], [x, y, middle - 0.02]),
    rod('chrome', [radius * 0.52, radius * 0.52, to - middle, 'z', 10], [x, y, (middle + to) / 2]),
  ];
};

/** A coil spring lying along Z. */
export const coil = (color, at, radius, from, to, turns, wire = 0.018) => Array.from({ length: turns }, (_, i) => (
  ring(color, [radius, wire, 'z', 14], [at[0], at[1], from + ((to - from) * (i + 0.5)) / turns], { turn: [0.18, 0, 0] })
));

/** A braided hose with a collar at each end. */
export const hose = (color, points, radius) => [
  tube(color, points, radius),
  ...[points[0], points.at(-1)].map((at) => rod('steel', [radius * 1.5, radius * 1.5, radius * 2.4, 'z', 8], at)),
];

/** A plain working limb lying along Z, `long` metres between its joints: box section, ribs, rams, hoses. */
export const strut = (long, wide, deep, { core = 'steel', rib = 'iron', ribs = 4 } = {}) => [
  joint(deep * 0.72, wide * 1.12, -long / 2 + 0.02), joint(deep * 0.58, wide * 1.3, long / 2),
  box(core, [wide, deep, long * 0.78], [0, 0, 0], { cut: Math.min(0.05, wide * 0.2) }),
  row(ribs, [0, 0, (long * 0.66) / ribs], box(rib, [wide * 1.13, deep * 1.1, 0.045])),
  twin(ram(wide * 0.36, deep * 0.66, -long * 0.38, long * 0.42, Math.min(0.05, wide * 0.18))),
  hose('rubber', [[-wide * 0.55, -deep * 0.2, -long * 0.4], [-wide * 0.8, -deep * 0.1, 0],
    [-wide * 0.6, -deep * 0.05, long * 0.42]], 0.022),
  tube('cable', [[-wide * 0.55, deep * 0.2, -long * 0.38], [-wide * 0.74, deep * 0.24, long * 0.1],
    [-wide * 0.6, 0, long * 0.44]], 0.016),
];

// The hand hangs down -Y with its palm facing the body and the thumb to the front.
export const FINGERS = [-0.17, -0.057, 0.057, 0.17];

/** A closed fist, about 0.45 m across. `armour` is the colour of the plate on its back. */
export const fist = (armour = 'body') => [
  rod('iron', [0.13, 0.13, 0.18, 'y', 14], [0, 0.2, 0]), ring('steel', [0.14, 0.02, 'y', 16], [0, 0.16, 0]),
  box('steel', [0.36, 0.36, 0.46], [0.02, -0.03, 0], { cut: 0.05 }),
  box(armour, [0.06, 0.3, 0.38], [0.215, -0.01, 0], { cut: 0.025 }),
  row(2, [0, 0.18, 0], rod('chrome', [0.018, 0.018, 0.02, 'x', 6], [0.25, -0.01, 0.13])),
  row(2, [0, 0.18, 0], rod('chrome', [0.018, 0.018, 0.02, 'x', 6], [0.25, -0.01, -0.13])),
  ...FINGERS.flatMap((z) => [
    box('iron', [0.36, 0.13, 0.1], [0, -0.28, z]), rod('steel', [0.075, 0.075, 0.098, 'z', 12], [0.18, -0.26, z]),
    rod('steel', [0.068, 0.068, 0.098, 'z', 12], [-0.18, -0.28, z]),
    box('iron', [0.12, 0.22, 0.1], [-0.2, -0.17, z]), rod('steel', [0.06, 0.06, 0.098, 'z', 10], [-0.2, -0.06, z]),
  ]),
  // Thumb folded across the front.
  rod('steel', [0.075, 0.075, 0.16, 'x', 12], [0.04, 0.0, 0.26]),
  box('iron', [0.26, 0.12, 0.12], [-0.09, -0.06, 0.28], { turn: [0, 0, 0.35] }),
  rod('steel', [0.065, 0.065, 0.12, 'z', 10], [-0.21, -0.11, 0.28]),
  box('iron', [0.1, 0.17, 0.12], [-0.23, -0.2, 0.26], { turn: [0, 0, 0.1] }),
];

