// The nose: butterfly bonnet, tall grille, bulbous front wings and lamps.
// Every part has a place on the truck and a place on the robot: [x, y, z] with +X to the driver's left, +Y up and
// +Z forward, and XYZ radians. `mirror: true` also makes the right-hand copy.
import { letters } from '../../parts/letters.js';
import { box, lathe, loft, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { arch, dome, wing } from '../../parts/curves.js';
import { outward, sides, strokes } from './sides.js';

const UP = Math.PI / 2; // turns a part's length to run down a limb or a chest

const CROWN = [[-0.66, 0.6, 0.3], [-0.2, 0.575, 0.3], [0.2, 0.53, 0.285], [0.42, 0.485, 0.24], [0.55, 0.45, 0.185],
  [0.63, 0.41, 0.115], [0.66, 0.37, 0.06]];

const BONNET = [
  loft('body', CROWN.map(([z, w, high]) => [z, [...dome(w, -0.22, high, 9, 0.62), [0, high - 0.07]]])),
  // Hinge down the middle, chrome spear and name along the side.
  tube('chrome', CROWN.slice(0, 6).map(([z, , high]) => [0.014, high + 0.004, z]), 0.016, { sides: 6 }),
  row(3, [0, 0, 0.24], rod('steel', [0.026, 0.026, 0.07, 'z', 8], [0.014, 0.302, -0.42])),
  box('chrome', [0.03, 0.026, 0.86], [0.578, 0.055, -0.16], { turn: [0, -0.1, 0] }),
  outward(strokes(letters('cream', 'GALLOWS', 0.1))).map((dot) => (
    { ...dot, at: [0.566 - (dot.at[2] + 0.3) * 0.1, dot.at[1] + 0.13, dot.at[2] - 0.28] })),
  // Louvres let the straight six breathe.
  box('seam', [0.014, 0.15, 0.68], [0.583, -0.065, -0.24], { cut: 0, turn: [0, -0.085, 0] }),
  row(9, [-0.0063, 0, 0.074], box('shade', [0.034, 0.145, 0.04], [0.59, -0.065, -0.24], { turn: [0, -0.62, 0],
    cut: 0.008 })),
  box('shade', [0.02, 0.03, 0.72], [0.59, -0.155, -0.24], { turn: [0, -0.085, 0] }),
  // Lift handle, T-latches and a sprung catch.
  box('chrome', [0.03, 0.03, 0.14], [0.535, -0.15, 0.24], { turn: [0, -0.18, 0] }),
  ...[-0.6, 0.44].map((z) => [box('chrome', [0.03, 0.09, 0.03], [z < 0 ? 0.6 : 0.485, -0.12, z]),
    rod('steel', [0.022, 0.022, 0.03, 'x', 6], [z < 0 ? 0.61 : 0.495, -0.16, z])]),
  // Stiffeners across the underside, seen on the robot's flanks.
  box('dark', [0.6, 0.04, 1.12], [0.265, -0.01, -0.06], { turn: [0, 0, -0.72] }),
  row(5, [0, 0, 0.23], box('iron', [0.56, 0.06, 0.05], [0.25, -0.035, -0.08], { turn: [0, 0, -0.72] })),
  tube('iron', [[0.08, 0.1, -0.5], [0.16, 0.05, 0], [0.14, 0.04, 0.36]], 0.022),
];

const face = (w, low, high) => arch(w, low, high, 8, 0.52);

/** Height of the grille opening at a distance from the middle. */
const barTop = (x) => -0.4 + 0.72 * (1 - Math.min(1, Math.abs(x) / 0.33) ** 3.6) ** 0.28;

const GRILLE = [
  loft('body', [[-0.24, face(0.43, -0.5, 0.4)], [-0.06, face(0.44, -0.5, 0.415)], [0.02, face(0.41, -0.48, 0.385)]]),
  plate('chrome', face(0.385, -0.455, 0.36), [0.07, 0.02, 'z'], [0, 0, 0.03]),
  plate('seam', face(0.33, -0.4, 0.315), [0.02, 0, 'z'], [0, 0, 0.062]),
  plate('iron', face(0.325, -0.395, 0.31), [0.012, 0, 'z'], [0, 0, 0.074], { skin: 'mesh' }),
  // Heavy upright teeth behind three crossbars.
  Array.from({ length: 9 }, (_, i) => {
    const x = (i - 4) * 0.069;
    const top = barTop(x) - 0.03;
    return box('chrome', [0.036, top + 0.37, 0.07], [x, (top - 0.37) / 2, 0.1], { cut: 0.012 });
  }),
  ...[-0.26, -0.04, 0.16].map((y) => box('steel', [0.6, 0.03, 0.04], [0, y, 0.1])),
  // Shield badge with a hook on it.
  plate('chrome', [[-0.11, 0.09], [0.11, 0.09], [0.11, -0.03], [0.06, -0.1], [0, -0.13], [-0.06, -0.1],
    [-0.11, -0.03]], [0.04, 0.012, 'z'], [0, 0.17, 0.145]),
  plate('body', [[-0.09, 0.07], [0.09, 0.07], [0.09, -0.02], [0.05, -0.08], [0, -0.105], [-0.05, -0.08],
    [-0.09, -0.02]], [0.02, 0.004, 'z'], [0, 0.17, 0.165]),
  tube('cream', [[0, 0.225, 0.18], [0, 0.17, 0.18], [0.035, 0.135, 0.18], [0.005, 0.1, 0.18], [-0.035, 0.125, 0.18]],
    0.011, { sides: 6 }),
  twin(rod('steel', [0.016, 0.016, 0.03, 'z', 6], [0.355, -0.2, 0.07]),
    rod('steel', [0.016, 0.016, 0.03, 'z', 6], [0.355, 0.05, 0.07]),
    rod('steel', [0.016, 0.016, 0.03, 'z', 6], [0.2, -0.43, 0.07]),
    row(4, [0, 0.13, 0], rod('steel', [0.016, 0.016, 0.02, 'x', 6], [0.436, -0.14, -0.14]))),
  box('dark', [0.7, 0.7, 0.05], [0, -0.06, -0.26]), row(5, [0, 0.13, 0], box('iron', [0.62, 0.05, 0.03],
    [0, -0.06, -0.29])),
];

const WING = [
  wing({ inside: -0.33, hub: [0.02, -0.33], clear: 0.55, line: [[-0.82, -0.22, 0.2], [-0.7, -0.09, 0.24],
    [-0.54, 0.1, 0.265], [-0.35, 0.26, 0.285], [-0.1, 0.35, 0.295], [0.14, 0.365, 0.295], [0.36, 0.31, 0.275],
    [0.54, 0.2, 0.235], [0.67, 0.06, 0.175], [0.75, -0.1, 0.1]] }),
  // Welt where the wing meets the bonnet, tread plate on the tail, splash bolts.
  tube('rubber', [[-0.32, 0.1, -0.54], [-0.32, 0.36, -0.1], [-0.32, 0.375, 0.14], [-0.32, 0.21, 0.54]], 0.016),
  box('iron', [0.4, 0.02, 0.26], [-0.02, -0.105, -0.7], { skin: 'tread', turn: [-0.86, 0, 0] }),
  row(3, [0, 0.09, 0], rod('steel', [0.014, 0.014, 0.02, 'x', 6], [0.255, -0.24, 0.63], { turn: [0, -0.4, 0] })),
  // Side lamp in a chrome bullet.
  lathe('chrome', [[0, -0.12], [0.03, -0.09], [0.046, -0.02], [0.046, 0.02], [0.036, 0.024]], 'z', [0.13, 0.38, 0.3]),
  lathe('amber', [[0, 0.055], [0.025, 0.045], [0.038, 0.02], [0, 0.01]], 'z', [0.13, 0.38, 0.3], { glow: true }),
  box('chrome', [0.03, 0.05, 0.08], [0.13, 0.335, 0.28]),
];

const HEADLAMP = [
  lathe('body', [[0, -0.36], [0.05, -0.33], [0.12, -0.2], [0.165, -0.04], [0.172, 0.02], [0.15, 0.03]], 'z',
    [0, 0, 0], { sides: 20 }),
  lathe('chrome', [[0.15, 0.0], [0.185, 0.0], [0.196, 0.03], [0.186, 0.06], [0.16, 0.07], [0.145, 0.04]], 'z',
    [0, 0, 0], { sides: 22 }),
  lathe('lamp', [[0, 0.075], [0.08, 0.068], [0.15, 0.04], [0.15, 0.02], [0, 0.0]], 'z', [0, 0, 0],
    { glow: true, sides: 20 }),
  // A heavy chrome eyelid makes him look permanently unimpressed.
  loft('chrome', [[-0.03, arch(0.196, 0.03, 0.2, 5, 1)], [0.07, arch(0.2, 0.03, 0.2, 5, 1)],
    [0.115, arch(0.175, 0.03, 0.165, 5, 1)]]),
  row(2, [0, 0.075, 0], box('seam', [0.27, 0.012, 0.02], [0, -0.035, 0.066], { cut: 0 })),
  box('seam', [0.012, 0.18, 0.02], [0, -0.05, 0.068], { cut: 0 }),
  rod('steel', [0.05, 0.07, 0.12, 'y', 10], [0, -0.2, -0.08]),
  tube('rubber', [[0, -0.05, -0.3], [-0.06, -0.12, -0.36], [-0.1, -0.24, -0.32]], 0.018),
];

// A buzzard with folded wings, waiting for something to break down.
const MASCOT = [
  lathe('chrome', [[0, 0.17], [0.03, 0.16], [0.055, 0.1], [0.06, 0.04], [0.035, 0], [0, 0]], 'y', [0, 0, -0.02],
    { sides: 12 }),
  twin(plate('chrome', [[-0.13, -0.02], [-0.04, 0.02], [0.03, 0.12], [0.02, 0.17], [-0.05, 0.13]], [0.024, 0.007, 'x'],
    [0.058, 0, 0], { turn: [0, 0.12, 0.12] }),
    box('amber', [0.014, 0.014, 0.012], [0.026, 0.222, 0.066], { glow: true })),
  tube('chrome', [[0, 0.14, -0.01], [0, 0.2, 0], [0, 0.22, 0.035]], 0.02, { sides: 7 }),
  lathe('chrome', [[0, 0.05], [0.024, 0.035], [0.034, 0], [0.02, -0.03], [0, -0.03]], 'z', [0, 0.215, 0.05],
    { sides: 10 }),
  tube('brass', [[0, 0.215, 0.085], [0, 0.21, 0.12], [0, 0.18, 0.13]], 0.012, { sides: 6 }),
  ring('rag', [0.045, 0.014, 'y', 12], [0, 0.155, -0.005]),
  box('chrome', [0.1, 0.02, 0.16], [0, -0.008, -0.02]),
];

/** A tall straight six with a side-draught carburettor and a fan belt. */
const ENGINE = [
  box('iron', [0.3, 0.44, 0.92], [0, -0.06, 0], { cut: 0.03 }),
  box('shade', [0.22, 0.12, 0.86], [0, 0.23, 0], { cut: 0.035 }), box('chrome', [0.05, 0.02, 0.5], [0, 0.295, 0]),
  lathe('brass', [[0, 0.05], [0.04, 0.045], [0.045, 0], [0, 0]], 'y', [0, 0.29, 0.34], { sides: 10 }),
  box('steel', [0.26, 0.16, 0.84], [0, -0.33, 0], { taper: [1.15, 1.03, 0] }),
  // Six exhaust stubs join one log, and the heat has turned it copper.
  row(6, [0, 0, 0.14], tube('copper', [[0.14, 0.06, 0], [0.22, 0.05, 0], [0.25, -0.04, -0.02]], 0.03, { sides: 7 })),
  rod('copper', [0.055, 0.055, 0.86, 'z', 12], [0.25, -0.06, -0.02]),
  row(6, [0, 0, 0.14], box('steel', [0.03, 0.09, 0.09], [0.155, 0.06, 0], { cut: 0.012 })),
  row(6, [0, 0, 0.14], rod('cream', [0.018, 0.014, 0.07, 'x', 6], [-0.18, 0.1, 0])),
  tube('cable', [[-0.21, 0.1, -0.35], [-0.27, 0.16, -0.1], [-0.24, 0.2, 0.2], [-0.2, 0.12, 0.35]], 0.016),
  lathe('steel', [[0, 0.16], [0.13, 0.15], [0.15, 0.08], [0.15, 0.0], [0.07, -0.02], [0.05, -0.12], [0, -0.12]], 'y',
    [-0.3, 0.18, 0.06], { sides: 18 }),
  rod('chrome', [0.03, 0.03, 0.03, 'y', 6], [-0.3, 0.35, 0.06]),
  lathe('chrome', [[0, 0.04], [0.05, 0.03], [0.1, 0.03], [0.1, 0], [0, 0]], 'z', [0, -0.18, 0.47]),
  lathe('chrome', [[0, 0.04], [0.04, 0.03], [0.07, 0.03], [0.07, 0], [0, 0]], 'z', [0.17, 0.02, 0.47]),
  tube('rubber', [[0.1, -0.2, 0.49], [0.24, 0.02, 0.49], [0.12, 0.1, 0.49], [-0.06, -0.1, 0.49], [-0.06, -0.26, 0.49],
    [0.1, -0.2, 0.49]], 0.014, { sides: 5 }),
  rod('cable', [0.065, 0.065, 0.2, 'y', 12], [-0.2, -0.14, -0.3]),
];

export const NOSE_PARTS = [
  { name: 'bonnet', mirror: true, shape: BONNET, car: { p: [0, 1.2, 1.8] },
    bone: 'chest', bot: { p: [0.36, 0.06, 0.42], r: [UP - 0.06, 0.5, 0] }, delay: 0.02 },
  { name: 'grille', shape: GRILLE, car: { p: [0, 1.0, 2.46] },
    bone: 'chest', bot: { p: [0, 0.1, 0.62], r: [-0.06, 0, 0] }, delay: 0.06 },
  ...sides({ name: 'wing', shape: WING, car: { p: [0.78, 0.8, 1.68] }, delay: 0.1,
    left: { bone: 'upperArmL', bot: { p: [0.2, 0.23, 0], r: [0, 0, 0] } },
    right: { bone: 'upperArmR', bot: { p: [-0.12, 0.36, 0], r: [0, 0, 0] } } }),
  { name: 'headlamp', mirror: true, shape: HEADLAMP, car: { p: [0.74, 1.13, 2.24] },
    bone: 'chest', bot: { p: [0.6, 0.5, 0.62], r: [-0.12, 0.3, 0] }, delay: 0.08 },
  { name: 'mascot', shape: MASCOT, car: { p: [0, 1.42, 2.36] },
    bone: 'chest', bot: { p: [0.86, 0.78, 0.1] }, delay: 0.14 },
  { name: 'engine', shape: ENGINE, car: { p: [0, 0.98, 1.72] },
    bone: 'chest', bot: { p: [0, -0.2, -0.62], r: [UP, 0, Math.PI] }, delay: 0.05 },
];
