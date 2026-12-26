// The struts of the frame, which are arms and legs. They lie down: +Z runs away from the body and +Y faces the front.
import { band, bar } from '../../parts/fittings.js';
import { fist, joint, ram } from '../../parts/mechanics.js';
import { box, lathe, loft, plate, rod, row, scaled, tube, twin } from '../../parts/pieces.js';
import { keel, lamellar, scale, vents } from './shapes.js';

const UP = Math.PI / 2;

/** Open truss: two rails, a spar, and rungs. Light, and it whistles. */
const truss = (long, wide, deep, ribs) => [
  twin(tube('gun', [[wide, 0, -long * 0.44], [wide * 1.15, deep * 0.2, 0], [wide * 0.7, 0, long * 0.44]], 0.026,
    { sides: 7 })),
  box('ink', [wide * 1.1, deep, long * 0.8], [0, 0, 0], { taper: [0.9, 1, 0], cut: 0.02 }),
  row(ribs, [0, 0, (long * 0.72) / ribs], box('gun', [wide * 2.1, deep * 0.5, 0.026], [0, 0, 0], { cut: 0.006 })),
];

const UPPER_ARM = [
  rod('iron', [0.105, 0.105, 0.2, 'x', 14], [0, 0, -0.4]), joint(0.09, 0.17, 0.43), truss(0.84, 0.062, 0.1, 4),
  ram(0, 0.085, -0.32, 0.36, 0.026), twin(ram(0.05, -0.08, -0.3, 0.34, 0.02)),
  tube('cable', [[-0.07, 0, -0.36], [-0.11, 0.03, 0], [-0.07, 0, 0.36]], 0.011, { sides: 5 }),
];

const FORE_ARM = [
  joint(0.09, 0.18, -0.43), truss(0.84, 0.058, 0.1, 4), ram(0, -0.085, -0.34, 0.34, 0.026),
  // Kote: splinted sleeve, white, with one hot line.
  loft('body', [[-0.34, scale(0.06, 0.05)], [-0.1, scale(0.095, 0.075)], [0.2, scale(0.085, 0.07)],
    [0.36, scale(0.05, 0.045)]], [0, 0.05, 0]),
  twin(box('ink', [0.016, 0.02, 0.5], [0.04, 0.118, 0.0], { cut: 0 }),
    box('shade', [0.012, 0.03, 0.44], [0.082, 0.07, 0.0],
    { cut: 0, turn: [0, 0, 0.4] }), rod('chrome', [0.01, 0.01, 0.02, 'y', 6], [0.06, 0.1, 0.24])),
  box('core', [0.014, 0.012, 0.36], [0, 0.126, 0.02], { cut: 0, glow: true }),
  band('chrome', 0.075, 0.05, 'z', [0, 0, 0.4], 14),
];

const THIGH = [
  rod('iron', [0.12, 0.12, 0.18, 'x', 14], [0, 0, -0.5]), joint(0.11, 0.19, 0.55), truss(1.1, 0.07, 0.13, 5),
  ram(0, 0.105, -0.42, 0.48, 0.032), twin(ram(0.055, -0.1, -0.4, 0.46, 0.025)),
  loft('ink', [[-0.38, scale(0.07, 0.05)], [0.0, scale(0.1, 0.07)], [0.36, scale(0.07, 0.05)]], [0, 0.08, 0]),
  loft('body', [[-0.3, scale(0.045, 0.02)], [0.0, scale(0.066, 0.03)], [0.28, scale(0.04, 0.02)]], [0, 0.14, 0]),
  tube('cable', [[-0.08, 0, -0.46], [-0.12, 0.03, 0], [-0.09, 0, 0.5]], 0.012, { sides: 5 }),
];

/** Swing arm: thin at the wheel end, deep where it pivots. */
const CALF = [
  loft('gun', [[-0.56, keel(0.07, -0.09, 0.0, 0.08)], [-0.2, keel(0.085, -0.15, -0.03, 0.07)],
    [0.56, keel(0.05, -0.05, 0.0, 0.05)]]),
  twin(...[[-0.36, 0.05], [-0.2, 0.046], [-0.05, 0.04], [0.09, 0.034], [0.22, 0.028]].map(([z, r]) => (
    rod('seam', [r, r, 0.008, 'x', 12], [0.077 - Math.max(0, z + 0.2) * 0.045, -0.025, z]))),
  box('shade', [0.012, 0.022, 0.74], [0.066, 0.045, 0.02], { cut: 0, turn: [0.02, 0.05, 0] })),
  joint(0.08, 0.16, 0.58), ram(0, -0.12, -0.4, 0.4, 0.024),
  // The muscle of it: a black fairing down the back, slotted.
  loft('ink', [[-0.42, scale(0.06, -0.04)], [-0.16, scale(0.085, -0.09)], [0.2, scale(0.05, -0.04)]], [0, -0.11, 0]),
  vents(4, [0, 0.004, 0.06], [0.08, 0.02, 0.018], [0, -0.196, -0.12]),
];

/** Cloven, like an old sock, and cut like a running shoe. */
const FOOT = [
  box('gun', [0.13, 0.12, 0.2], [0, 0.04, -0.08], { taper: [0.8, 0.8, 0], cut: 0.03 }),
  rod('iron', [0.062, 0.062, 0.19, 'x', 12], [0, 0.08, -0.06]),
  loft('body', [[-0.18, keel(0.075, -0.07, -0.01, 0.06)], [0.04, keel(0.09, -0.075, -0.02, 0.07)],
    [0.2, keel(0.085, -0.08, -0.045, 0.02)]]),
  twin(loft('ink', [[0.16, [[0.008, -0.085], [0.082, -0.085], [0.084, -0.045], [0.05, 0.02], [0.008, 0.02]]],
    [0.32, [[0.012, -0.085], [0.072, -0.085], [0.074, -0.06], [0.05, -0.028], [0.012, -0.028]]],
    [0.44, [[0.02, -0.08], [0.045, -0.08], [0.045, -0.072], [0.036, -0.064], [0.022, -0.064]]]]),
  rod('shade', [0.036, 0.036, 0.024, 'x', 10], [0.1, 0.08, -0.06]), ram(0.05, 0.06, -0.16, 0.08, 0.016),
  box('shade', [0.01, 0.02, 0.26], [0.088, -0.03, 0.04], { cut: 0 }), vents(3, [0, 0, 0.045], [0.012, 0.03, 0.016],
    [0.09, 0.005, -0.06], [0.4, 0, 0])),
  row(7, [0, 0, 0.07], box('rubber', [0.15, 0.03, 0.05], [0, -0.095, 0.06], { cut: 0.006 })),
  // A spur of a heel, with a skid on it.
  plate('gun', [[-0.12, 0.03], [-0.2, 0.0], [-0.3, -0.1], [-0.25, -0.11], [-0.12, -0.05]], [0.045, 0.01, 'x']),
  box('core', [0.02, 0.012, 0.12], [0, 0.066, 0.08], { cut: 0, glow: true, turn: [0.28, 0, 0] }),
];

const KNEE = [
  loft('body', [[-0.12, scale(0.05, 0.035)], [0.0, scale(0.09, 0.075)], [0.1, scale(0.075, 0.06)],
    [0.22, scale(0.02, 0.03)]]),
  loft('shade', [[-0.08, scale(0.02, 0.01)], [0.02, scale(0.034, 0.02)], [0.18, scale(0.008, 0.01)]], [0, 0.066, 0]),
  plate('ink', [[-0.12, 0.03], [0.02, 0.07], [-0.04, 0.16], [-0.18, 0.2]], [0.018, 0.005, 'x'], [0, 0.0, 0]),
  twin(rod('chrome', [0.013, 0.013, 0.02, 'x', 6], [0.084, 0.025, 0.0])),
];

/** Rear shock, doubling as whatever holds the shoulder up. */
const SHOCK = [
  rod('chrome', [0.018, 0.018, 0.4, 'z', 8]),
  lathe('spring', Array.from({ length: 13 }, (_, i) => [i % 2 ? 0.056 : 0.034, -0.12 + i * 0.02]).reverse(), 'z',
    [0, 0, 0], { sides: 12 }),
  ...[-0.13, 0.13].map((z) => rod('ink', [0.062, 0.062, 0.02, 'z', 13], [0, 0, z])),
  ...[-0.2, 0.2].map((z) => rod('iron', [0.03, 0.03, 0.05, 'x', 10], [0, 0, z])),
  rod('shade', [0.024, 0.024, 0.13, 'z', 9], [0.056, 0, -0.06]),
];

/** Under the beak, three laced plates that hang off each shoulder. */
const SODE = [
  ...lamellar([[0.12, 'ink'], [0.125, 'body'], [0.13, 'ink'], [0.13, 'shade']], 0.1, 0.045),
  bar('chrome', [-0.12, 0.02, -0.05], [0.12, 0.02, -0.05], 0.014, 7),
  twin(tube('cord', [[0.1, 0.03, -0.05], [0.12, 0.05, -0.12], [0.05, 0.04, -0.14]], 0.01, { sides: 5 })),
];

export const LIMB_PARTS = [
  { name: 'upperArmCore', mirror: true, shape: UPPER_ARM, car: { p: [0.1, 0.86, 0.3] },
    bone: 'upperArm', bot: { p: [0, -0.43, 0], r: [UP, 0, 0] }, delay: 0.06 },
  { name: 'foreArmCore', mirror: true, shape: FORE_ARM, car: { p: [0.25, 0.88, -0.24], r: [0, 0, 0] },
    bone: 'foreArm', bot: { p: [0, -0.44, 0], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'fist', mirror: true, shape: scaled(0.56, fist('ink')), car: { p: [0.29, 0.88, -0.52], r: [UP, 0, 0] },
    bone: 'hand', bot: { p: [0, -0.1, 0] }, delay: 0.14 },
  { name: 'thighCore', mirror: true, shape: THIGH, car: { p: [0.1, 0.42, 0.52] },
    bone: 'thigh', bot: { p: [0, -0.58, 0], r: [UP, 0, 0] }, delay: 0.12 },
  { name: 'calfCore', mirror: true, shape: CALF, car: { p: [0.24, 0.5, -0.48], r: [0, Math.PI, 0] },
    bone: 'calf', bot: { p: [0, -0.59, 0], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'foot', mirror: true, shape: FOOT, car: { p: [0.29, 0.32, -0.02] },
    bone: 'foot', bot: { p: [0, -0.11, 0.02] }, delay: 0.24 },
  { name: 'knee', mirror: true, shape: KNEE, car: { p: [0.2, 0.86, 0.72], r: [0, 0, -0.9] },
    bone: 'calf', bot: { p: [0, 0.08, 0.09], r: [UP, 0, 0] }, delay: 0.2 },
  { name: 'shock', mirror: true, shape: SHOCK, car: { p: [0.17, 0.72, -0.34], r: [0.7, 0, 0] },
    bone: 'upperArm', bot: { p: [-0.02, -0.42, -0.14], r: [UP, 0, 0] }, delay: 0.12 },
  { name: 'sode', mirror: true, shape: SODE, car: { p: [0.16, 0.98, -0.1], r: [0, Math.PI, -0.8] },
    bone: 'upperArm', bot: { p: [0.14, -0.04, 0], r: [UP, 0, -UP] }, delay: 0.18 },
];
