// The long front half: a flat hood in three pieces, a low shovel of a nose, the supercharger standing out of it all,
// and the scabbard let into the line beside it. Parts are modelled round their own origin; `car` puts them on the
// coupe and `bot` on a bone.
import { band, bar } from '../../parts/fittings.js';
import { box, lathe, loft, orbit, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

/** One side of the hood, cut square along the middle and folded once, near the edge. */
const lid = (w, top) => [[-0.23, top - 0.1], [w - 0.02, top - 0.16], [w, top - 0.075], [w - 0.09, top - 0.01],
  [-0.23, top + 0.02]];
const LID = [[-0.76, 0.27, 0.07], [-0.3, 0.27, 0.075], [0.3, 0.25, 0.04], [0.76, 0.22, -0.03]];

const BONNET = [
  loft('body', LID.map(([z, w, top]) => [z, lid(w, top)])),
  // Heat has to go somewhere: five slots, and a bronze line that follows the fold.
  row(5, [0, -0.004, 0.085], box('seam', [0.2, 0.02, 0.034], [0.03, 0.072, -0.28], { cut: 0, turn: [0.08, 0.25, 0] })),
  row(5, [0, -0.004, 0.085], box('shade', [0.21, 0.016, 0.026], [0.03, 0.088, -0.31], { cut: 0.004,
    turn: [0.42, 0.25, 0] })),
  tube('bronze', LID.map(([z, w, top]) => [w - 0.09, top - 0.006, z]), 0.011, { sides: 5 }),
  // Hood pins on red lanyards.
  rod('chrome', [0.03, 0.03, 0.014, 'y', 12], [0.06, 0.012, 0.62]), rod('chrome', [0.011, 0.011, 0.05, 'y', 6],
    [0.06, 0.03, 0.62]),
  tube('silk', [[0.06, 0.05, 0.62], [0.12, 0.035, 0.56], [0.13, 0.03, 0.48]], 0.008, { sides: 4 }),
  row(4, [0, -0.012, 0.36], rod('steel', [0.01, 0.01, 0.012, 'y', 5], [-0.19, 0.075, 0])),
  // Underneath, where the chest is hollow: ribs and a brace.
  box('dark', [0.4, 0.03, 1.36], [0.01, -0.09, 0], { cut: 0 }),
  row(5, [0, 0, 0.28], box('iron', [0.38, 0.05, 0.04], [0.01, -0.105, 0], { cut: 0 })),
];

const bulge = (w, top) => [[-w, -0.1], [w, -0.1], [w, top - 0.05], [w * 0.62, top], [-w * 0.62, top], [-w, top - 0.05]];

/** The raised middle of the hood, with the road painted down it. Later, a breastbone. */
const KEEL = [
  loft('body', [[-0.76, bulge(0.17, 0.05)], [-0.42, bulge(0.17, 0.07)], [0.34, bulge(0.16, 0.05)],
    [0.76, bulge(0.12, -0.03)]]),
  loft('bone', [[0.2, [[-0.07, 0.04], [0.07, 0.04], [0.07, 0.068], [-0.07, 0.068]]],
    [0.4, [[-0.066, 0.02], [0.066, 0.02], [0.066, 0.054], [-0.066, 0.054]]],
    [0.77, [[-0.05, -0.05], [0.05, -0.05], [0.05, -0.02], [-0.05, -0.02]]]]),
  row(3, [0, -0.023, 0.17], box('shade', [0.02, 0.012, 0.09], [0, 0.047, 0.44], { cut: 0, turn: [0.13, 0, 0] })),
  // The hole the supercharger lives in, framed in bronze.
  box('seam', [0.24, 0.03, 0.62], [0, 0.07, -0.26], { cut: 0 }),
  twin(box('bronze', [0.022, 0.03, 0.66], [0.128, 0.08, -0.26], { cut: 0.006 })),
  ...[-0.59, 0.07].map((z) => box('bronze', [0.26, 0.03, 0.022], [0, 0.08, z], { cut: 0.006 })),
  row(4, [0, 0, 0.14], box('steel', [0.2, 0.024, 0.04], [0, 0.083, -0.26], { cut: 0.006 })),
];

/** Half the nose: a shovel with one slit in it. The lamps are behind the slit and he sees no reason to open it. */
const NOSE = [
  loft('body', [[-0.27, [[-0.42, -0.3], [0.4, -0.3], [0.45, -0.1], [0.42, 0.1], [0.3, 0.17], [-0.42, 0.2]]],
    [0.1, [[-0.42, -0.24], [0.36, -0.24], [0.41, -0.08], [0.37, 0.06], [0.26, 0.11], [-0.42, 0.135]]],
    [0.33, [[-0.42, 0.0], [0.27, 0.0], [0.31, 0.015], [0.29, 0.035], [0.2, 0.055], [-0.42, 0.075]]]]),
  // Bronze lip along the edge that arrives first.
  box('bronze', [0.72, 0.022, 0.03], [-0.07, 0.035, 0.335], { cut: 0.006, turn: [0, 0.03, 0] }),
  // The slit, and what looks out of it.
  loft('shade', [[-0.02, [[-0.42, -0.17], [0.36, -0.17], [0.39, 0.0], [-0.42, 0.0]]],
    [0.27, [[-0.42, -0.07], [0.27, -0.07], [0.3, 0.0], [-0.42, 0.0]]]]),
  box('slit', [0.36, 0.026, 0.02], [0.07, -0.036, 0.28], { glow: true, cut: 0.004, turn: [0, 0.06, 0] }),
  row(4, [0.03, 0, 0], box('shade', [0.007, 0.05, 0.026], [0.07, -0.036, 0.284], { cut: 0 })),
  box('amber', [0.05, 0.026, 0.02], [0.3, -0.04, 0.262], { glow: true, cut: 0.004, turn: [0, 0.5, 0] }),
  // Grille mouth, set back in the shade, and the splitter under it.
  box('iron', [0.66, 0.1, 0.02], [-0.08, -0.13, 0.12], { skin: 'mesh', cut: 0, turn: [0.6, 0, 0] }),
  row(3, [0, -0.045, -0.034], box('steel', [0.68, 0.011, 0.016], [-0.07, -0.12, 0.165], { cut: 0 })),
  plate('shade', [[-0.42, 0.24], [0.2, 0.22], [0.42, 0.04], [0.46, -0.26], [-0.42, -0.26]], [0.034, 0.008, 'y'],
    [0, -0.29, 0]),
  tube('bronze', [[-0.4, -0.268, 0.236], [0.2, -0.268, 0.214], [0.42, -0.268, 0.036]], 0.009, { sides: 4 }),
  row(2, [0.3, 0, 0], rod('steel', [0.011, 0.011, 0.1, 'y', 6], [0.0, -0.24, 0.14])),
  // A cooling duct and the gap where it meets the wing.
  box('seam', [0.02, 0.1, 0.16], [0.415, -0.15, -0.02], { cut: 0, turn: [0, 0.14, 0] }),
  row(3, [0, 0.034, 0], box('steel', [0.016, 0.008, 0.14], [0.424, -0.15, -0.02], { cut: 0, turn: [0, 0.14, 0] })),
  box('dark', [0.76, 0.32, 0.03], [-0.01, -0.06, -0.28], { cut: 0 }),
  row(3, [0.24, 0, 0], box('iron', [0.05, 0.3, 0.03], [-0.02, -0.06, -0.3], { cut: 0 })),
];

/** A low, finned roots case with two butterflies in a flat hat. It whines. He does not. */
const BLOWER = [
  box('steel', [0.3, 0.1, 0.62], [0, -0.11, 0], { cut: 0.015 }),
  loft('steel', [[-0.29, bulge(0.17, 0.08)], [0.29, bulge(0.17, 0.08)]]),
  row(8, [0, 0, 0.07], box('iron', [0.355, 0.16, 0.016], [0, 0, 0], { cut: 0 })),
  loft('shade', [[-0.22, [[-0.15, 0.07], [0.15, 0.07], [0.12, 0.13], [-0.12, 0.13]]],
    [0.2, [[-0.18, 0.07], [0.18, 0.07], [0.165, 0.2], [-0.165, 0.2]]],
    [0.26, [[-0.18, 0.08], [0.18, 0.08], [0.165, 0.19], [-0.165, 0.19]]]]),
  box('seam', [0.3, 0.085, 0.02], [0, 0.135, 0.256], { cut: 0 }),
  twin(rod('bronze', [0.045, 0.045, 0.02, 'z', 14], [0.075, 0.135, 0.262]),
    rod('seam', [0.035, 0.035, 0.012, 'z', 12], [0.075, 0.135, 0.272]),
    box('brass', [0.066, 0.012, 0.016], [0.075, 0.135, 0.276], { cut: 0, turn: [0, 0, 0.5] })),
  box('bronze', [0.2, 0.012, 0.03], [0, 0.182, 0.02], { cut: 0, turn: [0.16, 0, 0] }),
  twin(tube('cable', [[0.17, 0.02, -0.24], [0.21, -0.04, -0.05], [0.18, -0.1, 0.18]], 0.012, { sides: 5 }),
    rod('chrome', [0.014, 0.014, 0.5, 'z', 6], [0.185, 0.04, 0])),
  rod('iron', [0.075, 0.085, 0.1, 'z', 12], [0, 0, 0.33]),
];

/** The flywheel on the front of it: heavy, spoked, and the last thing to stop when everything else has. */
const FLYWHEEL = [
  lathe('bronze', [[0.17, 0.03], [0.2, 0.024], [0.2, -0.024], [0.17, -0.03], [0.155, 0], [0.17, 0.03]], 'z',
    [0, 0, 0], { sides: 26 }),
  orbit(6, 'z', box('bronze', [0.034, 0.13, 0.026], [0, 0.1, 0], { taper: [0.7, 1, 0], cut: 0.005 })),
  lathe('steel', [[0, 0.06], [0.03, 0.056], [0.06, 0.03], [0.064, -0.05], [0, -0.05]], 'z', [0, 0, 0], { sides: 14 }),
  orbit(18, 'z', box('shade', [0.02, 0.022, 0.05], [0, 0.202, 0], { cut: 0 })),
  orbit(6, 'z', rod('chrome', [0.011, 0.011, 0.02, 'z', 6], [0, 0.043, 0.045]), 0.52),
  box('silk', [0.03, 0.05, 0.062], [0, 0.184, 0], { cut: 0 }),
];

/** The scabbard: black lacquer, three bronze fittings, one cord. He wears it. Nobody has seen why. */
const SAYA = [
  loft('shade', [[-0.6, [[-0.03, -0.055], [0.03, -0.055], [0.038, 0], [0.03, 0.055], [-0.03, 0.055], [-0.038, 0]]],
    [0.1, [[-0.03, -0.06], [0.03, -0.06], [0.036, -0.004], [0.03, 0.05], [-0.03, 0.05], [-0.036, -0.004]]],
    [0.78, [[-0.024, -0.095], [0.024, -0.095], [0.03, -0.05], [0.024, 0.0], [-0.024, 0.0], [-0.03, -0.05]]]]),
  box('bronze', [0.088, 0.126, 0.05], [0, 0, -0.6], { cut: 0.012 }),
  box('bronze', [0.08, 0.12, 0.034], [0, -0.004, -0.3], { cut: 0.01 }),
  loft('bronze', [[0.68, [[-0.034, -0.098], [0.034, -0.098], [0.034, 0.01], [-0.034, 0.01]]],
    [0.82, [[-0.022, -0.09], [0.022, -0.09], [0.022, -0.02], [-0.022, -0.02]]]]),
  // Hilt, wrapped, with a plain square guard.
  box('bronze', [0.15, 0.17, 0.022], [0, 0, -0.64], { cut: 0.03 }),
  loft('silk', [[-1.02, [[-0.026, -0.045], [0.026, -0.045], [0.026, 0.035], [-0.026, 0.035]]],
    [-0.65, [[-0.03, -0.05], [0.03, -0.05], [0.03, 0.045], [-0.03, 0.045]]]]),
  row(5, [0, 0.001, 0.068], box('shade', [0.066, 0.05, 0.03], [0, -0.004, -0.83], { cut: 0, turn: [0.785, 0, 0] })),
  box('bronze', [0.066, 0.094, 0.035], [0, -0.005, -1.03], { cut: 0.01 }),
  tube('silk', [[0.045, 0.04, -0.3], [0.075, -0.03, -0.2], [0.05, -0.1, -0.05], [0.055, -0.03, 0.05]], 0.012,
    { sides: 5 }),
  tube('silk', [[0.045, -0.03, -0.3], [0.09, -0.09, -0.26], [0.07, -0.16, -0.14]], 0.012, { sides: 5 }),
];

/** Radiator and fan, between the nose and the engine. */
const RADIATOR = [
  box('dark', [0.86, 0.32, 0.08], [0, 0, 0], { cut: 0.012 }),
  row(9, [0, 0.032, 0], box('steel', [0.78, 0.008, 0.02], [0, 0, 0.042], { cut: 0 })),
  twin(box('iron', [0.06, 0.34, 0.1], [0.42, 0, 0], { cut: 0.012 }),
    band('bronze', 0.12, 0.03, 'z', [0.19, 0, -0.05], 16), orbit(5, 'z', box('iron', [0.03, 0.1, 0.012],
      [0, 0.06, 0], { cut: 0, turn: [0, 0.5, 0] })).map((blade) => ({ ...blade, spin: undefined,
      at: [0.19 + Math.sin(blade.spin[1]) * 0.06, Math.cos(blade.spin[1]) * 0.06, -0.055],
      turn: [0, 0, -blade.spin[1]] })),
    bar('rubber', [0.3, 0.12, -0.04], [0.24, 0.17, -0.2], 0.03, 7)),
];

export const NOSE_PARTS = [
  { name: 'bonnet', mirror: true, shape: BONNET, car: { p: [0.4, 0.84, 1.18] },
    bone: 'chest', bot: { p: [0.35, 0.02, 0.29], r: [UP - 0.1, 0.42, 0] }, delay: 0 },
  { name: 'keel', shape: KEEL, car: { p: [0, 0.86, 1.18] },
    bone: 'chest', bot: { p: [0, 0.0, 0.37], r: [UP - 0.1, 0, 0] }, delay: 0.04 },
  { name: 'nose', mirror: true, shape: NOSE, car: { p: [0.42, 0.6, 2.2] },
    bone: 'pelvis', bot: { p: [0.4, -0.3, 0.22], r: [UP - 0.22, 0.62, 0] }, delay: 0.12 },
  { name: 'blower', shape: BLOWER, car: { p: [0, 1.0, 0.98] },
    bone: 'chest', bot: { p: [0, -0.5, -0.36], r: [0, UP, 0] }, delay: 0.08 },
  { name: 'flywheel', shape: FLYWHEEL, car: { p: [0, 1.02, 1.38] },
    bone: 'chest', bot: { p: [0, -0.48, -0.62], r: [0, Math.PI, 0] }, delay: 0.1 },
  { name: 'saya', shape: SAYA, car: { p: [0.47, 0.94, 1.02], r: [0.035, -0.03, 0] },
    bone: 'pelvis', bot: { p: [0.62, 0.1, -0.2], r: [0.42, Math.PI - 0.25, 0] }, delay: 0.16 },
  { name: 'radiator', shape: RADIATOR, car: { p: [0, 0.6, 1.9] },
    bone: 'chest', bot: { p: [0, 0.18, -0.3], r: [0, Math.PI, 0] }, delay: 0.1 },
];
