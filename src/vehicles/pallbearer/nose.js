// The nose: skull mascot, chapel-arch grille, long bonnet, lamps and bumper. Positions are [x, y, z] with +X to the
// driver's left, +Y up and +Z forward. `mirror: true` also makes the matching right-hand part.
import { letters } from '../../parts/letters.js';
import { box, lathe, loft, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { aim } from './place.js';
import { archBand, pointedArch } from './shapes.js';
import { SKULL } from './skull.js';

const UP = Math.PI / 2;

// The chrome surround. It ends up as the rim of the robot's hood.
const SHELL = [
  plate('chrome', archBand([0.39, -0.42, 0.12, 0.46], [0.33, -0.42, 0.11, 0.385]), [0.15, 0.022, 'z']),
  plate('black', archBand([0.35, -0.41, 0.11, 0.405], [0.325, -0.41, 0.1, 0.375]), [0.17, 0.006, 'z'], [0, 0, 0.005]),
  plate('body', archBand([0.4, -0.42, 0.12, 0.475], [0.36, -0.42, 0.11, 0.42]), [0.1, 0.015, 'z'], [0, 0, -0.06]),
  twin(row(5, [0, 0.11, 0], rod('steel', [0.013, 0.013, 0.02, 'z', 6], [0.36, -0.12, 0.078])),
    box('chrome', [0.09, 0.05, 0.17], [0.36, -0.41, 0]),
    // Little crockets climb the arch like a chapel roof.
    ...[[0.36, 0.2, 0.5], [0.27, 0.32, 0.9], [0.15, 0.42, 1.05]].map(([x, y, lean]) => (
      box('chrome', [0.035, 0.07, 0.05], [x + 0.03, y + 0.03, 0], { turn: [0, 0, -lean], taper: [0.2, 0.6, 0] })))),
];

const RIBS = [[0.32, 0.2], [0.21, 0.26], [0.1, 0.3], [-0.01, 0.315], [-0.12, 0.31], [-0.23, 0.295], [-0.33, 0.26]];

// Half the grille: bars spill from a central spine and sweep back round the sides. The robot wears it as ribs.
const GRILLE = [
  ...RIBS.flatMap(([y, x]) => [
    tube('chrome', [[0.02, y + 0.01, 0.07], [x * 0.5, y + 0.018, 0.075], [x * 0.88, y - 0.025, 0.02],
      [x, y - 0.075, -0.11]], 0.026, { sides: 5 }),
    box('steel', [0.05, 0.05, 0.05], [0.035, y + 0.01, 0.07], { cut: 0.012 }),
  ]),
  box('chrome', [0.045, 0.78, 0.05], [0.014, 0.0, 0.085], { taper: [0.8, 1, 0] }),
  row(6, [0, 0.11, 0], rod('black', [0.012, 0.012, 0.06, 'z', 6], [0.02, -0.01, 0.1])),
  box('iron', [0.04, 0.74, 0.03], [0.03, 0, 0.03]),
  box('iron', [0.03, 0.62, 0.04], [0.3, -0.1, -0.1]),
];

// Behind the bars a votive lamp burns; on the robot it sits where a heart would.
const RADIATOR = [
  plate('dark', pointedArch(0.33, -0.36, 0.08, 0.36), [0.1, 0.015, 'z']),
  plate('iron', pointedArch(0.29, -0.32, 0.07, 0.31), [0.012, 0, 'z'], [0, 0, 0.052], { skin: 'mesh' }),
  row(11, [0.052, 0, 0], box('steel', [0.008, 0.5, 0.02], [0, -0.06, 0.055], { cut: 0 })),
  box('brass', [0.68, 0.06, 0.13], [0, -0.38, 0]), twin(box('brass', [0.05, 0.48, 0.12], [0.33, -0.12, 0])),
  lathe('brass', [[0, -0.09], [0.075, -0.085], [0.085, -0.05], [0.05, -0.03], [0, -0.03]], 'y', [0, 0.04, 0.13]),
  lathe('ghost', [[0, 0.13], [0.018, 0.08], [0.045, 0.03], [0.05, 0], [0.035, -0.03], [0, -0.04]], 'y', [0, 0.05, 0.13],
    { glow: true, sides: 10 }),
  ...[-1, 1].flatMap((side) => [tube('brass', [[0.07 * side, -0.03, 0.13], [0.085 * side, 0.08, 0.15],
    [0.04 * side, 0.18, 0.14], [0, 0.21, 0.13]], 0.008, { sides: 4 })]),
  tube('rubber', [[-0.24, 0.12, -0.05], [-0.28, 0.2, -0.13], [-0.18, 0.24, -0.2]], 0.032),
  tube('rubber', [[0.24, -0.3, -0.05], [0.3, -0.26, -0.13], [0.2, -0.2, -0.2]], 0.032),
];

const lidRow = (half, spring, apex, thick) => {
  const curve = pointedArch(half, spring, spring, apex, 5).slice(1, 7);
  const inner = pointedArch(half - thick, spring, spring, apex - thick * 1.2, 5).slice(1, 7);
  return [...curve, ...inner.reverse()].map(([x, y]) => [x - 0.22, y - 1.1]);
};

const BONNET = [
  loft('body', [[-0.62, lidRow(0.53, 1.06, 1.3, 0.04)], [-0.2, lidRow(0.48, 1.05, 1.285, 0.04)],
    [0.25, lidRow(0.42, 1.02, 1.262, 0.04)], [0.6, lidRow(0.36, 0.99, 1.235, 0.04)]]),
  loft('seam', [[-0.58, lidRow(0.49, 1.05, 1.255, 0.03)], [0.57, lidRow(0.325, 0.985, 1.19, 0.03)]]),
  // Centre hinge, painted coach line and two rows of louvres that follow the slope.
  tube('chrome', [[-0.21, 0.205, -0.62], [-0.21, 0.19, -0.2], [-0.21, 0.165, 0.25], [-0.21, 0.138, 0.6]], 0.016),
  row(5, [0, -0.0145, 0.26], rod('steel', [0.022, 0.022, 0.07, 'z', 7], [-0.21, 0.178, 0])),
  ...[-0.42, -0.32, -0.22, -0.12, -0.02, 0.08, 0.18].flatMap((z, i) => [
    box('seam', [0.2, 0.008, 0.045], [0.06 - i * 0.004, 0.118 - i * 0.004, z], { cut: 0, turn: [0, 0, -0.62] }),
    box('shade', [0.2, 0.012, 0.055], [0.066 - i * 0.004, 0.13 - i * 0.004, z - 0.012],
      { turn: [0.42, 0, -0.62], cut: 0.004 }),
  ]),
  tube('black', [[0.24, 0.0, -0.61], [0.2, -0.01, -0.2], [0.14, -0.035, 0.25], [0.09, -0.065, 0.59]], 0.012),
  ...[-0.5, 0.42].map((z) => rod('steel', [0.018, 0.018, 0.03, 'y', 6], [-0.1, 0.17 - z * 0.05, z])),
  // Hand grips along the lower edge.
  ...[-0.3, 0.25].map((z) => tube('chrome', [[0.23 - z * 0.12, -0.02, z - 0.06], [0.27 - z * 0.12, 0.0, z - 0.03],
    [0.27 - z * 0.12, 0.0, z + 0.03], [0.22 - z * 0.12, -0.03, z + 0.06]], 0.009, { sides: 5 })),
];

const BONNET_SIDE = [
  box('body', [0.045, 0.46, 1.16], [0, 0, 0], { cut: 0.014 }),
  box('seam', [0.012, 0.29, 0.94], [0.022, 0.0, -0.04], { cut: 0 }),
  row(15, [0, 0, 0.062], box('body', [0.05, 0.28, 0.034], [0.03, 0.0, -0.04], { turn: [0, 0.6, 0], cut: 0 })),
  box('chrome', [0.03, 0.018, 1.1], [0.028, 0.175, 0], { cut: 0.005 }),
  box('chrome', [0.03, 0.018, 1.1], [0.028, -0.175, 0], { cut: 0.005 }),
  ...[-0.46, 0.42].map((z) => box('chrome', [0.05, 0.05, 0.1], [0.045, 0.2, z], { cut: 0.012 })),
  box('dark', [0.04, 0.38, 1.02], [-0.03, 0, 0]), row(5, [0, 0, 0.22], box('iron', [0.035, 0.4, 0.04], [-0.055, 0, 0])),
  row(6, [0, 0, 0.2], rod('steel', [0.013, 0.013, 0.02, 'x', 6], [0.026, -0.205, 0])),
  // Plain cowl panel reaching back to the door.
  box('body', [0.04, 0.46, 0.2], [0.004, 0, -0.67], { cut: 0.012 }),
  box('black', [0.045, 0.4, 0.014], [0.006, 0, -0.6], { cut: 0 }),
  // Steps out to the wider door, so nobody can see through the gap beside the cowl.
  box('body', [0.18, 0.5, 0.03], [0.08, 0.01, -0.765], { cut: 0.008 }),
  lathe('chrome', [[0, 0.03], [0.05, 0.02], [0.06, 0], [0, 0]], 'x', [0.024, 0.02, -0.68], { sides: 10 }),
];

// Mourning lamps: a heavy lid half closes each eye.
const HEADLAMP = [
  lathe('body', [[0, -0.33], [0.03, -0.31], [0.075, -0.22], [0.12, -0.1], [0.15, 0.02], [0.155, 0.07], [0, 0.07]], 'z',
    [0, 0, 0], { sides: 18 }),
  lathe('chrome', [[0.13, 0.04], [0.172, 0.05], [0.178, 0.1], [0.155, 0.125], [0.135, 0.1]], 'z', [0, 0, 0],
    { sides: 18 }),
  lathe('lamp', [[0, 0.115], [0.08, 0.108], [0.14, 0.085], [0.14, 0.06], [0, 0.06]], 'z', [0, 0, 0], { glow: true }),
  plate('shade', [[-0.15, 0.0], [-0.13, 0.08], [-0.08, 0.13], [0, 0.155], [0.08, 0.13], [0.13, 0.08], [0.15, -0.045]],
    [0.03, 0.008, 'z'], [0, 0, 0.122]),
  rod('seam', [0.026, 0.026, 0.012, 'z', 10], [-0.01, -0.045, 0.114]),
  row(3, [0.07, 0, 0], box('seam', [0.006, 0.09, 0.012], [0, -0.075, 0.108], { cut: 0 })),
  plate('chrome', [[-0.3, 0.05], [0.02, 0.145], [0.07, 0.185], [0.05, 0.215], [-0.14, 0.16]], [0.016, 0.004, 'x']),
  lathe('chrome', [[0.035, -0.12], [0.05, -0.17], [0.06, -0.22], [0, -0.22], [0, -0.12]], 'y', [0, 0, -0.02],
    { sides: 10 }),
  ring('steel', [0.128, 0.01, 'z', 18], [0, 0, -0.08]),
  rod('steel', [0.012, 0.012, 0.03, 'y', 6], [0, -0.17, 0.12]),
];

const blade = (y, reach) => plate('chrome', [[0.0, 0.03], [0.4, 0.025], [0.66, -0.03], [reach, -0.2],
  [reach - 0.05, -0.24],
  [0.62, -0.085], [0.38, -0.03], [0, -0.025]], [0.065, 0.02, 'y'], [0, y, 0]);

// Each half hangs from the hips as the crest of a pelvis.
const BUMPER = [
  blade(0.062, 0.93), blade(-0.062, 0.9),
  row(2, [0.4, 0, 0], box('chrome', [0.08, 0.24, 0.07], [0.22, 0, 0.02], { taper: [0.7, 0.7, 0], cut: 0.025 })),
  lathe('chrome', [[0, 0.15], [0.03, 0.13], [0.055, 0.06], [0.06, 0], [0, 0]], 'z', [0.42, 0, 0.03], { sides: 12 }),
  box('black', [0.7, 0.03, 0.03], [0.34, 0, -0.02]),
  box('iron', [0.5, 0.05, 0.05], [0.33, 0, -0.07]), box('iron', [0.06, 0.09, 0.26], [0.33, 0, -0.16]),
  row(3, [0.24, 0, 0], rod('steel', [0.016, 0.016, 0.16, 'y', 6], [0.32, 0, -0.01])),
  // A trumpet horn tucked behind.
  lathe('brass', [[0, -0.2], [0.02, -0.2], [0.022, 0.02], [0.04, 0.09], [0.085, 0.14], [0.075, 0.14], [0, 0.03]], 'z',
    [0.14, 0.0, -0.12], { sides: 14 }),
];

const RIP_PLATE = [
  plate('black', pointedArch(0.17, -0.13, 0.02, 0.15), [0.05, 0.012, 'z']),
  plate('cream', pointedArch(0.145, -0.108, 0.02, 0.12), [0.03, 0.006, 'z'], [0, 0, 0.018]),
  letters('black', 'RIP', 0.1, [0, -0.045, 0.036]),
  box('black', [0.014, 0.07, 0.012], [0, 0.06, 0.034], { cut: 0 }),
  box('black', [0.045, 0.014, 0.012], [0, 0.068, 0.034], { cut: 0 }),
  twin(rod('steel', [0.01, 0.01, 0.02, 'z', 6], [0.12, -0.085, 0.034])),
  box('moss', [0.36, 0.035, 0.07], [0, -0.14, 0.01], { cut: 0.012 }),
];

const FLAG = [
  rod('chrome', [0.008, 0.012, 0.62, 'y', 6], [0, 0.31, 0]),
  lathe('brass', [[0, 0.09], [0.008, 0.06], [0.026, 0.03], [0.008, 0.0], [0, 0]], 'y', [0, 0.61, 0], { sides: 6 }),
  loft('plum', [[-0.42, [[-0.02, 0.4], [0.0, 0.4], [0.0, 0.41], [-0.02, 0.41]]],
    [-0.28, [[0.012, 0.36], [0.026, 0.36], [0.026, 0.5], [0.012, 0.5]]],
    [-0.14, [[-0.026, 0.32], [-0.012, 0.32], [-0.012, 0.55], [-0.026, 0.55]]],
    [0, [[-0.007, 0.32], [0.007, 0.32], [0.007, 0.58], [-0.007, 0.58]]]]),
  twin(box('cream', [0.008, 0.14, 0.022], [0.016, 0.45, -0.07], { cut: 0 }),
    box('cream', [0.008, 0.022, 0.08], [0.016, 0.475, -0.07], { cut: 0 })),
  lathe('steel', [[0, 0.03], [0.025, 0.03], [0.035, 0], [0, 0]], 'y', [0, 0, 0], { sides: 8 }),
];

export const NOSE_PARTS = [
  { name: 'skull', shape: SKULL, car: { p: [0, 1.56, 2.27], r: [0.08, 0, 0] },
    bone: 'head', bot: { p: [0, 0.26, 0.2], r: [0.12, 0, 0] }, delay: 0.04 },
  { name: 'grilleShell', shape: SHELL, car: { p: [0, 0.82, 2.26] },
    bone: 'head', bot: { p: [0, 0.24, 0.36], r: [0.02, 0, 0] }, delay: 0.03 },
  { name: 'grille', mirror: true, shape: GRILLE, car: { p: [0, 0.8, 2.24] },
    bone: 'chest', bot: { p: [0.045, 0.02, 0.34], r: [0, 0.14, 0] }, delay: 0.06 },
  { name: 'radiator', shape: RADIATOR, car: { p: [0, 0.8, 2.04] },
    bone: 'chest', bot: { p: [0, 0.04, 0.16] }, delay: 0.04 },
  { name: 'bonnet', mirror: true, shape: BONNET, car: { p: [0.22, 1.1, 1.6] },
    bone: 'chest', bot: { p: [0.66, -0.36, 0.28], r: [UP - 0.06, -0.12, 0] }, delay: 0.1 },
  { name: 'bonnetSide', mirror: true, shape: BONNET_SIDE, car: { p: [0.445, 0.78, 1.58], r: [0, -0.134, 0] },
    bone: 'pelvis', bot: { p: [0.34, -0.68, 0.3], r: aim([0.06, -1, 0.1], [0.5, 0, -0.86]) }, delay: 0.14, sway: 0.2 },
  { name: 'headlamp', mirror: true, shape: HEADLAMP, car: { p: [0.57, 1.05, 2.28] },
    bone: 'calf', bot: { p: [0, 0.0, 0.2] }, delay: 0.1 },
  { name: 'frontBumper', mirror: true, shape: BUMPER, car: { p: [0, 0.47, 2.74] },
    bone: 'pelvis', bot: { p: [0.03, -0.02, 0.24], r: [0, 0.25, 0.42] }, delay: 0.14 },
  { name: 'ripPlate', shape: RIP_PLATE, car: { p: [0, 0.52, 2.8] },
    bone: 'pelvis', bot: { p: [0, 0.0, 0.32] }, delay: 0.16 },
  { name: 'flag', mirror: true, shape: FLAG, sway: 0.14, loose: true, car: { p: [0.84, 0.98, 2.16] },
    bone: 'chest', bot: { p: [0.98, 0.5, -0.12], r: [0.1, 0, -0.35] }, delay: 0.08 },
];
