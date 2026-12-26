// The bed: what he hauls, the cage of ribs over it, and the chains that fail to hold it down. Same format as nose.js.
import { bar, chain } from '../../parts/fittings.js';
import { box, lathe, loft, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

/** The outline of a headstone, standing on its foot. */
const slab = (w, h) => [[-w, 0], [w, 0], [w, h * 0.62], [w * 0.92, h * 0.76], [w * 0.7, h * 0.9], [w * 0.36, h * 0.98],
  [0, h], [-w * 0.36, h * 0.98], [-w * 0.7, h * 0.9], [-w * 0.92, h * 0.76], [-w, h * 0.62]];

const stone = (w, h, at, turn, decal) => [
  plate('stone', slab(w, h), [0.14, 0.025, 'z'], at, { turn }),
  box('stone', [w * 1.5, h * 0.56, 0.012], [at[0], at[1] + h * 0.52, at[2] + 0.074], { turn, cut: 0, decal }),
];

const BEDSIDE = [
  plate('body', [[-0.98, -0.3], [0.94, -0.3], [0.94, 0.26], [0.8, 0.32], [-0.9, 0.32], [-1.0, 0.18]],
    [0.12, 0.03, 'x']),
  box('shade', [0.014, 0.4, 1.64], [0.066, 0.0, -0.02], { cut: 0, decal: 'tombName' }),
  tube('chrome', [[0.0, 0.36, 0.86], [0.0, 0.41, 0.74], [0.0, 0.41, -0.8], [0.0, 0.34, -0.92]], 0.03, { sides: 8 }),
  row(4, [0, 0, 0.44], box('steel', [0.05, 0.08, 0.06], [0, 0.36, -0.02])),
  // Stake pockets, inner ribs and mud that has set.
  row(5, [0, 0, 0.38], box('iron', [0.07, 0.56, 0.08], [-0.08, 0.0, -0.02])),
  box('dark', [0.03, 0.54, 1.8], [-0.07, 0.0, -0.02]),
  row(6, [0, 0, 0.32], rod('steel', [0.018, 0.018, 0.03, 'x', 6], [0.066, -0.245, -0.02])),
  lathe('ember', [[0, 0.04], [0.035, 0.03], [0.05, 0], [0, 0]], 'x', [0.066, 0.2, -0.88], { glow: true, sides: 10 }),
];

const TAILGATE = [
  plate('body', [[-0.72, -0.28], [0.72, -0.28], [0.72, 0.24], [0.62, 0.3], [-0.62, 0.3], [-0.72, 0.24]],
    [0.11, 0.025, 'z']),
  box('shade', [1.24, 0.4, 0.014], [0, 0.0, -0.06], { cut: 0, turn: [0, Math.PI, 0], decal: 'tombMotto' }),
  twin(lathe('ember', [[0, 0.05], [0.05, 0.04], [0.075, 0.01], [0.075, 0], [0, 0]], 'z', [0.62, -0.14, -0.05],
    { glow: true, turn: [Math.PI, 0, 0], sides: 12 }), box('steel', [0.07, 0.12, 0.09], [0.64, 0.22, -0.02],
      { cut: 0.015 }),
  chain(6, 0.74, 0.2, -0.04, 'iron')),
  box('dark', [1.3, 0.48, 0.03], [0, 0, 0.065]), row(4, [0.36, 0, 0], box('iron', [0.07, 0.5, 0.05], [0, 0, 0.085])),
  row(2, [1.0, 0, 0], rod('steel', [0.02, 0.02, 0.03, 'z', 6], [0, 0.22, -0.066])),
];

/** One rib: a hoop of bone from one side of the bed to the other, bolted at the feet. */
const rib = (z, w, high) => [
  twin(tube('bone', [[w * 0.98, -0.36, z], [w * 1.06, 0.0, z], [w * 0.92, high * 0.74, z], [w * 0.5, high, z],
    [0.05, high * 1.04, z]], 0.055, { sides: 7 }),
  box('steel', [0.12, 0.1, 0.13], [w * 0.98, -0.34, z], { cut: 0.02 }),
  rod('chrome', [0.022, 0.022, 0.16, 'z', 6], [w * 0.98, -0.34, z])),
];

const RIBS = [
  rib(0.62, 0.72, 0.6), rib(0.2, 0.75, 0.56), rib(-0.22, 0.73, 0.48), rib(-0.62, 0.68, 0.36),
  // A backbone down the middle, one knuckle at a time.
  ...Array.from({ length: 9 }, (_, i) => {
    const z = 0.72 - i * 0.18;
    const y = 0.64 - Math.max(0, 0.3 - z) ** 1.3 * 0.24;
    return [box('bone', [0.15, 0.1, 0.13], [0, y, z], { cut: 0.03 }),
      box('bone', [0.05, 0.13, 0.07], [0, y + 0.1, z - 0.02], { turn: [-0.5, 0, 0], taper: [0.5, 0.5, 0], cut: 0.01 })];
  }),
  bar('iron', [0, 0.58, 0.76], [0, 0.4, -0.76], 0.04),
];

/** This week's work, roped down badly. */
const LOAD = [
  box('dark', [1.24, 0.08, 1.66], [0, -0.32, 0]), row(5, [0, 0, 0.34], box('wood', [1.22, 0.04, 0.28], [0, -0.265, 0])),
  stone(0.27, 0.72, [0.3, -0.25, 0.38], [-0.3, 0.2, 0.06], 'tombRip'),
  stone(0.23, 0.6, [-0.3, -0.25, 0.3], [-0.42, -0.25, -0.12], 'tombOops'),
  stone(0.25, 0.62, [0.08, -0.25, -0.16], [-0.62, 0.1, 0.16], 'tombNext'),
  lathe('moss', [[0, 0.09], [0.1, 0.07], [0.17, 0.02], [0.19, 0], [0, 0]], 'y', [-0.38, -0.25, -0.46], { sides: 10 }),
  // A cross that did not come from round here.
  box('stone', [0.12, 0.62, 0.1], [-0.42, 0.04, -0.3], { turn: [-0.5, 0.3, 0.2], cut: 0.02 }),
  box('stone', [0.38, 0.12, 0.1], [-0.44, 0.16, -0.37], { turn: [-0.5, 0.3, 0.2], cut: 0.02 }),
  tube('iron', [[-0.6, 0.1, 0.5], [-0.2, 0.38, 0.32], [0.3, 0.42, 0.3], [0.6, 0.08, 0.1]], 0.024, { sides: 5 }),
  tube('iron', [[-0.6, 0.06, -0.5], [0.0, 0.2, -0.2], [0.6, 0.08, -0.4]], 0.024, { sides: 5 }),
];

/** Two of the better ones, bolted to the front as a bumper. They come back later as knuckles. */
const HEADSTONE = [
  plate('stone', slab(0.34, 0.86), [0.17, 0.03, 'z'], [0, -0.43, 0]),
  plate('stone', slab(0.28, 0.72), [0.03, 0.008, 'z'], [0, -0.37, 0.09]),
  box('stone', [0.5, 0.5, 0.012], [0, 0.03, 0.11], { cut: 0, decal: 'tombRip' }),
  // Straps, bolts and four spikes nobody asked the family about.
  row(2, [0, 0.52, 0], box('steel', [0.76, 0.08, 0.05], [0, -0.08, 0.1], { cut: 0.012 })),
  twin(row(2, [0, 0.52, 0], rod('chrome', [0.034, 0.034, 0.04, 'z', 6], [0.31, -0.08, 0.14])),
    row(2, [0, 0.52, 0], lathe('steel', [[0, 0.16], [0.05, 0.0], [0, 0]], 'z', [0.16, -0.08, 0.12], { sides: 7 }))),
  box('iron', [0.3, 0.6, 0.12], [0, -0.05, -0.13], { cut: 0.02 }), box('moss', [0.5, 0.06, 0.2], [0, -0.42, 0.01],
    { cut: 0.02 }),
  plate('moss', [[-0.12, 0], [0.1, 0.02], [0.06, 0.1], [-0.02, 0.16], [-0.1, 0.1]], [0.025, 0.006, 'z'],
    [0.2, -0.4, 0.1]),
];

const BUMPER = [
  rod('shade', [0.09, 0.09, 1.9, 'x', 12]), twin(lathe('chrome',
    [[0, 0.06], [0.07, 0.05], [0.1, 0], [0.1, -0.06], [0, -0.06]],
    'x', [0.95, 0, 0], { sides: 12 }),
  bar('shade', [0.62, 0, 0], [0.42, 0.34, -0.1], 0.045), bar('iron', [0.4, 0, 0], [0.4, 0.05, -0.42], 0.06),
  box('hot', [0.09, 0.2, 0.2], [0.74, 0, 0], { cut: 0.02 })),
  rod('shade', [0.045, 0.045, 0.9, 'x', 8], [0, 0.34, -0.1]),
  // Winch, fairlead and hook.
  rod('iron', [0.11, 0.11, 0.34, 'x', 12], [0, 0.14, -0.06]),
    rod('steel', [0.09, 0.09, 0.28, 'x', 14], [0, 0.14, -0.05]),
  box('steel', [0.36, 0.1, 0.05], [0, 0.1, 0.09], { cut: 0.015 }),
  tube('hot', [[0, 0.1, 0.12], [0, 0.0, 0.2], [0.05, -0.07, 0.2], [0, -0.13, 0.2], [-0.05, -0.08, 0.2]], 0.022,
    { sides: 6 }),
];

const FLOOR = [
  loft('dark', [[-0.9, 0.62], [0, 0.66], [0.9, 0.66]].map(([z, w]) => (
    [z, [[-w, -0.06], [w, -0.06], [w, 0.06], [-w, 0.06]]]))),
  row(5, [0, 0, 0.38], box('iron', [1.38, 0.1, 0.1], [0, -0.06, 0])),
  twin(box('steel', [0.1, 0.12, 1.86], [0.44, -0.09, 0])),
  // The side he shows people: a treaded plate and a warning.
  box('iron', [1.1, 0.02, 0.8], [0, 0.066, 0.42], { skin: 'tread', cut: 0 }),
];

export const BED_PARTS = [
  { name: 'bedside', mirror: true, shape: BEDSIDE, car: { p: [0.78, 1.98, -1.62] },
    bone: 'thigh', bot: { p: [0.27, -0.42, 0.02], r: [UP, 0, 0] }, delay: 0.14 },
  { name: 'tailgate', shape: TAILGATE, car: { p: [0, 1.96, -2.62] },
    bone: 'pelvis', bot: { p: [0, -0.12, 0.42], r: [0.1, Math.PI, 0] }, delay: 0.18 },
  { name: 'ribs', shape: RIBS, car: { p: [0, 2.34, -1.62] },
    bone: 'chest', bot: { p: [0, 0.08, -0.62], r: [-UP - 0.12, 0, 0] }, delay: 0.12 },
  { name: 'load', shape: LOAD, car: { p: [0, 2.0, -1.66] },
    bone: 'chest', bot: { p: [0, -0.02, -0.78], r: [-UP - 0.1, 0, 0] }, delay: 0.16 },
  { name: 'floor', shape: FLOOR, car: { p: [0, 1.62, -1.64] },
    bone: 'pelvis', bot: { p: [0, 0.05, -0.4], r: [UP + 0.3, 0, 0] }, delay: 0.2 },
  { name: 'headstone', mirror: true, shape: HEADSTONE, car: { p: [0.42, 1.24, 2.66] },
    bone: 'hand', bot: { p: [0.02, -0.2, 0.34], r: [0.1, 0, Math.PI] }, delay: 0.24 },
  { name: 'bumper', shape: BUMPER, car: { p: [0, 1.18, 2.42] },
    bone: 'pelvis', bot: { p: [0, 0.22, 0.32] }, delay: 0.1 },
];
