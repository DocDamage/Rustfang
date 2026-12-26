// The left arm and both legs. They ride inside the chassis as rails and suspension. Same format as nose.js.
// Limb parts are modelled lying down: +Z runs away from the body and +Y faces the front.
import { fist, ram } from '../../parts/mechanics.js';
import { box, lathe, loft, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { band, coils, limb } from '../../parts/fittings.js';

const UP = Math.PI / 2;

const UPPER_ARM = [
  limb(0.82, 0.26, 0.28), box('shade', [0.2, 0.05, 0.44], [0, 0.165, 0.02], { taper: [0.8, 0.94, 0] }),
  row(3, [0, 0, 0.1], box('seam', [0.12, 0.012, 0.03], [0, 0.192, 0.02], { cut: 0 })),
];

const FORE_ARM = [
  limb(0.84, 0.28, 0.3, { core: 'dark', ribs: 5 }),
  box('body', [0.26, 0.06, 0.52], [0, 0.19, 0.04], { taper: [0.8, 0.94, 0] }),
  box('hazard', [0.2, 0.012, 0.12], [0, 0.224, 0.2], { cut: 0 }),
  row(2, [0.14, 0, 0], rod('steel', [0.016, 0.016, 0.02, 'y', 6], [0, 0.222, -0.14])),
  // Bracket that carries the door, and the wrist cuff.
  box('steel', [0.14, 0.1, 0.5], [0.2, 0, 0.02]), row(2, [0, 0, 0.34], rod('chrome', [0.04, 0.04, 0.06, 'x', 10],
    [0.26, 0, 0.02])),
  lathe('steel', [[0.12, 0.42], [0.19, 0.43], [0.21, 0.38], [0.19, 0.31], [0.12, 0.29]], 'z', [0, 0, 0],
    { sides: 14 }),
  band('chrome', 0.2, 0.04, 'z', [0, 0, 0.39]),
];

const THIGH = [
  limb(0.98, 0.32, 0.34, { ribs: 5 }),
  // Hip ram along the front and a spanner strapped inside the leg.
  ram(0, 0.25, -0.4, 0.44, 0.06), row(2, [0, 0, 0.5], box('leather', [0.4, 0.42, 0.05])),
  box('chrome', [0.03, 0.06, 0.56], [-0.21, 0.02, 0.0]), ring('chrome', [0.05, 0.02, 'x', 8], [-0.21, 0.02, 0.31]),
  ring('chrome', [0.045, 0.018, 'x', 8], [-0.21, 0.02, -0.31]),
];

const CALF = [
  limb(0.98, 0.3, 0.32, { core: 'dark', ribs: 6 }),
  // Truck-sized coil-over down the back of the leg.
  rod('chrome', [0.04, 0.04, 0.8, 'z', 10], [0, -0.22, 0]),
  coils('spring', 0.09, -0.3, 0.24, 7, 0.026, 'z', [0, -0.22, 0], 11),
  rod('iron', [0.08, 0.08, 0.18, 'z', 12], [0, -0.22, 0.32]),
  rod('steel', [0.1, 0.1, 0.03, 'z', 14], [0, -0.22, -0.32]),
  tube('rubber', [[0.18, -0.12, -0.38], [0.24, -0.1, 0], [0.18, -0.1, 0.42]], 0.022, { sides: 5 }),
];

const HEEL = [
  box('dark', [0.42, 0.18, 0.4], [0, 0, 0], { taper: [0.8, 0.8, 0.02], cut: 0.04 }),
  box('steel', [0.5, 0.06, 0.46], [0, -0.1, 0.0]), row(4, [0, 0, 0.11], box('rubber', [0.46, 0.035, 0.06],
    [0, -0.1275, 0.0])),
  rod('iron', [0.12, 0.12, 0.42, 'x', 16], [0, 0.08, 0.2]), twin(rod('chrome', [0.07, 0.07, 0.03, 'x', 8],
    [0.22, 0.08, 0.2]), box('shade', [0.03, 0.14, 0.32], [0.215, -0.01, -0.03])),
  box('hazard', [0.36, 0.1, 0.02], [0, -0.03, -0.205], { cut: 0 }),
];

/** Half the push bumper, thick enough to shove a bus. Laid end-on it makes a boot. */
const BUMPER = [
  loft('steel', [[-0.17, [[-0.5, -0.14], [0.46, -0.14], [0.5, -0.06], [0.5, 0.06], [0.46, 0.14], [-0.5, 0.14]]],
    [0.05, [[-0.5, -0.15], [0.47, -0.15], [0.51, -0.06], [0.51, 0.06], [0.47, 0.15], [-0.5, 0.15]]],
    [0.12, [[-0.5, -0.1], [0.41, -0.1], [0.45, -0.04], [0.45, 0.04], [0.41, 0.1], [-0.5, 0.1]]]]),
  box('hazard', [0.9, 0.1, 0.012], [-0.03, 0, 0.122], { cut: 0 }),
  // Fat rubber buffers in chrome-edged shoes.
  ...[-0.32, 0.22].flatMap((x) => [
    box('rubber', [0.18, 0.42, 0.1], [x, 0.075, 0.16], { cut: 0.03 }),
    box('chrome', [0.21, 0.36, 0.06], [x, 0.05, 0.12], { cut: 0.012 }),
    row(4, [0, 0.085, 0], box('seam', [0.184, 0.016, 0.1], [x, 0.08, 0.164], { cut: 0 })),
    rod('steel', [0.02, 0.02, 0.02, 'z', 6], [x, 0.225, 0.212]),
  ]),
  // Tow eye, tread plate, sole ribs and mounting irons.
  ring('chrome', [0.055, 0.02, 'y', 12], [-0.05, 0.0, 0.17]), box('iron', [0.94, 0.016, 0.2], [0, 0.152, -0.05],
    { skin: 'tread' }),
  row(6, [0.16, 0, 0], box('rubber', [0.1, 0.02, 0.24], [0, -0.145, -0.04])),
  row(2, [0.5, 0, 0], box('iron', [0.1, 0.18, 0.12], [-0.04, 0.02, -0.14])),
  row(4, [0.24, 0, 0], rod('steel', [0.018, 0.018, 0.03, 'y', 6], [0, 0.162, 0.03])),
  // The end that meets its twin on the truck is a steel toecap on the robot.
  box('hazard', [0.02, 0.2, 0.2], [-0.505, 0.02, -0.03], { cut: 0 }),
  box('chrome', [0.05, 0.05, 0.28], [-0.51, -0.1, -0.02]),
  row(2, [0, 0, 0.2], rod('steel', [0.022, 0.022, 0.03, 'x', 6], [-0.515, 0.12, -0.03])),
];

export const LIMB_PARTS = [
  { name: 'upperArmCore', shape: UPPER_ARM, car: { p: [0.2, 0.62, -0.95] },
    bone: 'upperArmL', bot: { p: [0, -0.41, 0], r: [UP, 0, 0] }, delay: 0.06 },
  { name: 'foreArmCore', shape: FORE_ARM, car: { p: [-0.2, 0.62, -0.95] },
    bone: 'foreArmL', bot: { p: [0, -0.42, 0], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'fist', shape: fist('yellow'), car: { p: [0.36, 0.94, 0.62] },
    bone: 'handL', bot: { p: [0, -0.18, 0] }, delay: 0.12 },
  { name: 'thighCore', mirror: true, shape: THIGH, car: { p: [0.3, 0.6, 0.3] },
    bone: 'thigh', bot: { p: [0, -0.49, 0], r: [UP, 0, 0] }, delay: 0.14 },
  { name: 'calfCore', mirror: true, shape: CALF, car: { p: [0.26, 0.62, -1.94] },
    bone: 'calf', bot: { p: [0, -0.49, 0], r: [UP, 0, 0] }, delay: 0.18 },
  { name: 'heel', mirror: true, shape: HEEL, car: { p: [0.28, 0.44, 1.2] },
    bone: 'foot', bot: { p: [0, -0.105, -0.16] }, delay: 0.26 },
  { name: 'pushBumper', mirror: true, shape: BUMPER, car: { p: [0.5, 0.5, 2.62] },
    bone: 'foot', bot: { p: [0.02, -0.095, 0.26], r: [0, UP, 0] }, delay: 0.3 },
];
