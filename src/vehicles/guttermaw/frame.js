// Spine, ribs, hips and the working limbs. They ride inside the vehicle as chassis. Same format as trunk.js.
// Limb parts are modelled lying down: +Z runs away from the body and +Y faces the front.
import { coil, joint, ram } from '../../parts/mechanics.js';
import { box, lathe, orbit, ring, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

const RIBCAGE = [
  box('dark', [1.5, 0.66, 0.92], [0, 0, 0], { cut: 0.12 }),
  // Barrel hoops, back and front.
  twin(row(4, [0, 0, 0.2], box('iron', [0.62, 0.08, 0.08], [0.36, 0.35, 0], { turn: [0, 0, -0.14], cut: 0 })),
    row(4, [0, 0, 0.2], box('steel', [0.6, 0.07, 0.07], [0.36, -0.35, 0], { turn: [0, 0, 0.14], cut: 0 })),
    // Shoulder sockets.
    lathe('steel', [[0.17, 0.2], [0.25, 0.2], [0.29, 0.1], [0.29, -0.04], [0.2, -0.14], [0, -0.14], [0, 0.08],
      [0.17, 0.08]], 'x', [0.8, 0.02, -0.26], { sides: 18 }),
    orbit(1, 'x', box('shade', [0.3, 0.2, 0.12], [0.56, 0.2, -0.4])),
    tube('rubber', [[0.3, 0.38, -0.36], [0.55, 0.42, -0.12], [0.66, 0.3, 0.3]], 0.034),
    tube('cable', [[0.2, 0.4, -0.4], [0.4, 0.43, 0], [0.3, 0.38, 0.4]], 0.018, { sides: 5 })),
  box('iron', [0.7, 0.6, 0.1], [0, 0, 0.48]), box('iron', [0.6, 0.5, 0.1], [0, 0.04, -0.48]),
];

const SPINE = [
  rod('dark', [0.22, 0.24, 0.8, 'z', 16]),
  row(5, [0, 0, 0.16], lathe('iron', [[0.2, 0.05], [0.3, 0.03], [0.3, -0.03], [0.2, -0.05]], 'z', [0, 0, 0],
    { sides: 14 })),
  row(5, [0, 0, 0.16], box('chrome', [0.1, 0.12, 0.07], [0, -0.31, 0], { taper: [1, 0.6, 0] })),
  twin(ram(0.36, 0.08, -0.36, 0.4, 0.06),
    tube('rubber', [[0.2, 0.22, -0.38], [0.3, 0.28, 0], [0.18, 0.24, 0.38]], 0.034)),
];

const HIPS = [
  box('steel', [0.72, 0.34, 0.46], [0, 0, 0], { cut: 0.06 }),
  twin(lathe('iron', [[0, 0.16], [0.13, 0.16], [0.23, 0.11], [0.23, -0.1], [0, -0.1]], 'x', [0.36, -0.05, 0]),
    box('iron', [0.12, 0.36, 0.1], [0.22, 0.02, 0.23]),
    tube('rubber', [[0.12, 0.18, -0.2], [0.3, 0.22, -0.25], [0.4, 0.02, -0.22]], 0.03)),
  // Kerb guard between the legs.
  box('shade', [0.3, 0.3, 0.09], [0, -0.16, 0.25], { taper: [1.5, 1, 0] }),
  box('hazard', [0.24, 0.07, 0.02], [0, -0.12, 0.3], { cut: 0 }),
  row(2, [0.24, 0, 0], rod('chrome', [0.018, 0.018, 0.02, 'z', 6], [0, -0.02, 0.3])),
  lathe('iron', [[0, 0.12], [0.12, 0.1], [0.19, 0.03], [0.2, -0.06], [0, -0.06]], 'z', [0, -0.04, -0.24],
    { turn: [Math.PI, 0, 0] }),
];

/** Thick, short, folded like a concertina: a bulldog has no neck to speak of. */
const NECK = [
  rod('dark', [0.25, 0.3, 0.56, 'z', 16]),
  row(5, [0, 0, 0.11], lathe('rubber', [[0.24, 0.045], [0.32, 0.02], [0.32, -0.02], [0.24, -0.045]], 'z', [0, 0, 0],
    { sides: 14 })),
  twin(ram(0.36, 0.1, -0.26, 0.28, 0.05)),
  tube('cable', [[0.14, 0.3, -0.26], [0.2, 0.38, 0], [0.1, 0.32, 0.26]], 0.018, { sides: 5 }),
];

const limbCore = (long, wide, deep) => [
  rod('iron', [deep * 0.68, deep * 0.68, wide * 1.3, 'x', 16], [0, 0, -long / 2 + 0.02]),
  joint(deep * 0.56, wide * 1.34, long / 2),
  box('steel', [wide, deep, long * 0.76], [0, 0, 0], { cut: 0.05 }),
  row(4, [0, 0, long * 0.17], box('iron', [wide * 1.14, deep * 1.1, 0.055])),
];

const UPPER_ARM = [
  limbCore(0.92, 0.27, 0.27),
  twin(ram(0.09, 0.19, -0.36, 0.4, 0.055)), ram(0, -0.19, -0.34, 0.4, 0.06),
  tube('cable', [[-0.17, -0.06, -0.38], [-0.23, -0.02, -0.1], [-0.19, 0.05, 0.2], [-0.17, 0, 0.42]], 0.018),
  tube('rubber', [[-0.17, 0.05, -0.38], [-0.22, 0.1, -0.05], [-0.18, 0.0, 0.42]], 0.028),
];

const FORE_ARM = [
  box('dark', [0.28, 0.32, 0.78], [0, 0, 0], { cut: 0.05 }),
  row(4, [0, 0, 0.17], box('iron', [0.32, 0.36, 0.05], [0, 0, 0])),
  twin(ram(0.08, 0.2, -0.34, 0.38, 0.045)),
  // Wrist turntable that drives the brush.
  lathe('steel', [[0, 0.5], [0.16, 0.5], [0.22, 0.46], [0.24, 0.4], [0.2, 0.32], [0, 0.3]], 'z', [0, 0, 0],
    { sides: 18 }),
  ring('chrome', [0.23, 0.018, 'z', 18], [0, 0, 0.42]),
  orbit(8, 'z', rod('dark', [0.018, 0.018, 0.03, 'z', 6], [0.18, 0, 0.5])),
  tube('rubber', [[-0.15, -0.12, -0.38], [-0.22, -0.16, 0], [-0.16, -0.1, 0.4]], 0.028),
];

const THIGH = [
  limbCore(0.78, 0.32, 0.32),
  twin(ram(0.11, 0.22, -0.32, 0.38, 0.06)), twin(ram(0.1, -0.21, -0.3, 0.36, 0.055)),
  tube('cable', [[-0.2, 0, -0.34], [-0.26, 0.04, -0.1], [-0.23, -0.04, 0.16], [-0.22, 0, 0.36]], 0.02),
];

const CALF = [
  box('dark', [0.3, 0.32, 0.66], [0, 0, 0], { cut: 0.06 }),
  row(4, [0, 0, 0.14], box('iron', [0.34, 0.28, 0.045])),
  joint(0.15, 0.34, 0.38),
  // Fat spring down the back of the leg.
  rod('chrome', [0.04, 0.04, 0.6, 'z', 10], [0, -0.22, 0.02]), coil('shade', [0, -0.22], 0.1, -0.22, 0.2, 5, 0.026),
  rod('iron', [0.09, 0.09, 0.14, 'z', 12], [0, -0.22, 0.28]),
  twin(ram(0.13, 0.17, -0.26, 0.36, 0.04)),
  tube('rubber', [[-0.17, -0.08, -0.32], [-0.23, -0.05, 0], [-0.18, -0.02, 0.36]], 0.026),
];

const HEEL = [
  box('dark', [0.44, 0.2, 0.34], [0, 0, 0], { taper: [0.8, 0.8, 0.02], cut: 0.04 }),
  box('steel', [0.5, 0.07, 0.4], [0, -0.09, 0]),
  row(4, [0, 0, 0.1], box('rubber', [0.46, 0.04, 0.05], [0, -0.12, 0])),
  rod('iron', [0.12, 0.12, 0.5, 'x', 14], [0, 0.1, 0.16]),
  twin(rod('chrome', [0.07, 0.07, 0.03, 'x', 8], [0.26, 0.1, 0.16]),
    // Dew claws dug into the road.
    lathe('chrome', [[0, 0.14], [0.03, 0.07], [0.05, 0], [0, 0]], 'z', [0.16, -0.06, -0.18],
      { turn: [0.3 - Math.PI, 0, 0], sides: 6 })),
  box('shade', [0.34, 0.16, 0.05], [0, 0.03, -0.18], { turn: [0.2, 0, 0] }),
];

export const FRAME_PARTS = [
  { name: 'ribcage', shape: RIBCAGE, car: { p: [0, 1.1, 1.18], r: [UP, 0, 0] },
    bone: 'chest', bot: { p: [0, 0.06, -0.02], r: [UP, 0, 0] }, delay: 0.02 },
  { name: 'spine', shape: SPINE, car: { p: [0, 0.74, -0.1] },
    bone: 'chest', bot: { p: [0, -0.7, -0.12], r: [UP, 0, 0] }, delay: 0.06 },
  { name: 'hips', shape: HIPS, car: { p: [0, 0.7, -1.0] },
    bone: 'pelvis', bot: { p: [0, 0, 0] }, delay: 0.1 },
  { name: 'neck', shape: NECK, car: { p: [0, 0.92, 1.76] },
    bone: 'chest', bot: { p: [0, 0.4, 0.5], r: [-0.3, 0, 0] }, delay: 0.04 },
  { name: 'upperArmCore', mirror: true, shape: UPPER_ARM, car: { p: [0.44, 0.74, 0.5] },
    bone: 'upperArm', bot: { p: [0, -0.48, 0], r: [UP, 0, 0] }, delay: 0.08 },
  { name: 'foreArmCore', mirror: true, shape: FORE_ARM, car: { p: [0.5, 0.72, -0.44] },
    bone: 'foreArm', bot: { p: [0, -0.48, 0], r: [UP, 0, 0] }, delay: 0.12 },
  { name: 'thighCore', mirror: true, shape: THIGH, car: { p: [0.36, 0.6, -1.36] },
    bone: 'thigh', bot: { p: [0, -0.4, 0], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'calfCore', mirror: true, shape: CALF, car: { p: [0.4, 0.94, -1.68] },
    bone: 'calf', bot: { p: [0, -0.4, 0], r: [UP, 0, 0] }, delay: 0.2 },
  { name: 'heel', mirror: true, shape: HEEL, car: { p: [0.32, 0.62, -2.0] },
    bone: 'foot', bot: { p: [0, -0.12, -0.14] }, delay: 0.27 },
];
