// The rear: split doors, ladder, grease drum and step. Same format as sides.js.
// Doors face +Z with their inner edge at +X.
import { arc, lathe, orbit, plate, ring, row, twin } from '../../parts/pieces.js';
import { aim, inside, onBall } from './place.js';
import { band, box, rod, tube } from './stock.js';
import { checks, rivets } from './trimmings.js';

const UP = Math.PI / 2;

/** A long strap hinge across a door. */
const strap = (y) => [
  box('steel', [0.6, 0.055, 0.024], [-0.18, y, 0.06], { cut: 0.008 }),
  rod('iron', [0.032, 0.032, 0.13, 'y', 10], [-0.48, y, 0.05]),
  row(3, [0.2, 0, 0], rod('chrome', [0.014, 0.014, 0.02, 'z', 6], [-0.18, y, 0.076])),
];

const doorBack = (high) => [
  box('dark', [0.86, high - 0.1, 0.05], [0, 0, -0.06], { skin: 'quilt' }),
  row(3, [0.36, 0, 0], box('iron', [0.05, high - 0.06, 0.05], [0, 0, -0.095])),
];

const DOOR_TOP = [
  box('body', [0.98, 0.92, 0.1], [0, 0.02, 0], { cut: 0.022 }), doorBack(0.88),
  // Barred porthole. The curtain is a tea towel.
  box('trim', [0.6, 0.46, 0.03], [0.03, 0.08, 0.05]), box('glass', [0.52, 0.38, 0.03], [0.03, 0.08, 0.058],
    { decal: 'glare' }),
  row(4, [0.13, 0, 0], rod('chrome', [0.013, 0.013, 0.46, 'y', 8], [0.03, 0.08, 0.095])),
  row(2, [0, 0.45, 0], box('chrome', [0.62, 0.03, 0.05], [0.03, 0.08, 0.075], { cut: 0.008 })),
  strap(0.37), strap(-0.27),
  box('shade', [0.92, 0.03, 0.03], [0, -0.37, 0.055], { cut: 0.008 }), rivets(7, [0.14, 0, 0], [0, 0.415, 0.056], 'z'),
  rod('chrome', [0.016, 0.016, 0.76, 'y', 8], [0.43, 0, 0.09]), row(3, [0, 0.32, 0], box('steel', [0.05, 0.05, 0.06],
    [0.43, 0, 0.066])),
];

const DOOR_LOW = [
  box('body', [0.98, 0.96, 0.1], [0, 0, 0], { cut: 0.022 }), doorBack(0.96),
  checks(0.98, 0, 0).flat().map((piece) => ({ ...piece, size: [piece.size[2], piece.size[1], piece.size[0]],
    at: [piece.at[2], piece.at[1] + 0.39, piece.at[0] + 0.056] })),
  strap(-0.32),
  // How's my cooking, and a cat door for something larger than a cat.
  box('cream', [0.4, 0.3, 0.014], [-0.2, 0.09, 0.056], { cut: 0 }),
  box('body', [0.38, 0.28, 0.014], [-0.2, 0.09, 0.062],
    { decal: 'greasetrapNotes', cut: 0 }),
  box('tin', [0.34, 0.36, 0.022], [0.2, 0.06, 0.056]), box('trim', [0.26, 0.26, 0.02], [0.2, 0.05, 0.066]),
  row(5, [0, 0.05, 0], box('tin', [0.26, 0.02, 0.04], [0.2, 0.05, 0.075], { turn: [0.6, 0, 0], cut: 0.004 })),
  // Turning handle with a padlock.
  box('steel', [0.1, 0.18, 0.03], [0.4, -0.18, 0.06]), box('chrome', [0.2, 0.04, 0.04], [0.34, -0.18, 0.1]),
  box('brass', [0.07, 0.07, 0.03], [0.4, -0.31, 0.08]), ring('steel', [0.026, 0.008, 'z', 10], [0.4, -0.262, 0.08]),
  box('tin', [0.9, 0.12, 0.022], [0, -0.4, 0.052], { skin: 'tread' }), rivets(7, [0.14, 0, 0], [0, -0.4, 0.066], 'z'),
];

// Runs up the back door to the roof. The robot wears it as a backbone.
const LADDER = [
  twin(rod('chrome', [0.024, 0.024, 1.86, 'y', 8], [0.19, 0, 0]),
    tube('chrome', [[0.19, 0.92, 0], [0.19, 1.03, -0.02], [0.19, 1.06, -0.12], [0.19, 1.05, -0.2]], 0.024)),
  row(7, [0, 0.26, 0], box('tin', [0.38, 0.036, 0.06], [0, 0, 0], { skin: 'tread', cut: 0.008 })),
  twin(row(3, [0, 0.74, 0], box('iron', [0.05, 0.06, 0.12], [0.19, 0, -0.06])),
    row(3, [0, 0.74, 0], rod('chrome', [0.012, 0.012, 0.02, 'z', 6], [0.19, 0, 0.032]))),
  // Hoses down the middle: gutters on the truck, nerves on the robot.
  tube('rubber', [[0.08, -0.9, -0.05], [0.11, -0.4, 0.0], [0.07, 0.2, -0.02], [0.1, 0.9, -0.04]], 0.022),
  tube('cable', [[-0.08, -0.9, -0.05], [-0.1, -0.3, 0.0], [-0.08, 0.3, -0.02], [-0.1, 0.9, -0.04]], 0.016),
];

// Last month's frying oil, full to the brim. Stands on +Y.
const DRUM = [
  lathe('relish', [[0, 0.38], [0.26, 0.38], [0.27, 0.36], [0.27, 0.14], [0.285, 0.12], [0.27, 0.1], [0.27, -0.12],
    [0.285, -0.14], [0.27, -0.16], [0.27, -0.38], [0, -0.38]], 'y', [0, 0, 0], { sides: 24, skin: 'rust' }),
  lathe('steel', [[0.25, 0.4], [0.285, 0.4], [0.285, 0.36], [0.25, 0.36]], 'y', [0, 0, 0], { sides: 24 }),
  lathe('grease', [[0, 0.392], [0.25, 0.388], [0.25, 0.37], [0, 0.37]], 'y', [0, 0, 0], { sides: 20 }),
  // Over the rim and down the side.
  ...[0.3, 0.75, 1.1, 2.4, 3.9, 5.2].map((a, i) => {
    const [x, z] = [Math.sin(a), Math.cos(a)];
    const low = [0.0, 0.22, 0.12, -0.1, 0.16, 0.05][i];
    return tube('grease', [[x * 0.2, 0.392, z * 0.2], [x * 0.285, 0.41, z * 0.285], [x * 0.3, 0.3, z * 0.3],
      [x * 0.285, low, z * 0.285]], 0.026, { sides: 6 });
  }),
  box('cream', [0.3, 0.2, 0.012], [0, -0.02, 0.282], { cut: 0 }), box('trim', [0.24, 0.05, 0.012], [0, 0.03, 0.288],
    { cut: 0 }), box('gravy', [0.2, 0.03, 0.012], [0, -0.04, 0.288], { cut: 0 }),
  // A ladle standing in it, and the ring that straps it on.
  rod('steel', [0.012, 0.012, 0.36, 'y', 6], [0.08, 0.5, 0.04], { turn: [0.2, 0, -0.3] }),
  band('iron', 0.292, 0.035, 'y', [0, 0.24, 0], 20), box('iron', [0.12, 0.08, 0.1], [0, 0.24, -0.31]),
  box('iron', [0.12, 0.08, 0.1], [0, -0.26, -0.31]), band('iron', 0.292, 0.035, 'y', [0, -0.26, 0], 20),
];

// Half the rear step. Turned lengthways it is the sole of a foot, with three fat toes at the outer end.
const STEP = [
  box('tin', [0.98, 0.1, 0.44], [0, 0.03, 0], { skin: 'tread' }), box('steel', [0.94, 0.12, 0.38], [0, -0.06, 0]),
  row(6, [0.155, 0, 0], box('rubber', [0.09, 0.05, 0.4], [0, -0.135, 0])),
  row(3, [0, 0, 0.145], box('tin', [0.24, 0.2, 0.135], [0.46, -0.02, 0], { taper: [0.8, 0.86, -0.02], cut: 0.035 })),
  row(3, [0, 0, 0.145], box('body', [0.12, 0.03, 0.1], [0.46, 0.09, 0], { cut: 0.01 })),
  box('body', [0.46, 0.05, 0.4], [0.05, 0.1, 0], { cut: 0.015 }), box('trim', [0.4, 0.014, 0.1], [0.05, 0.128, 0]),
  row(4, [0.2, 0, 0], rod('chrome', [0.018, 0.018, 0.03, 'y', 6], [-0.12, 0.09, 0.18])),
  row(4, [0.2, 0, 0], rod('chrome', [0.018, 0.018, 0.03, 'y', 6], [-0.12, 0.09, -0.18])),
  box('amber', [0.012, 0.05, 0.12], [0.59, 0.03, 0], { glow: true }), box('iron', [0.12, 0.12, 0.3], [-0.42, 0.06, 0]),
];

const POT_LID = [
  // The spare: a wheel-sized pan lid with the pig's portrait pressed into it.
  lathe('tin', [[0, 0.1], [0.2, 0.09], [0.42, 0.04], [0.47, 0.03], [0.48, 0], [0, 0]], 'z', [0, 0, 0],
    { sides: 24, skin: 'polish' }),
  band('chrome', 0.485, 0.03, 'z', [0, 0, 0.012], 24), band('steel', 0.31, 0.012, 'z', [0, 0, 0.075], 18),
  tube('iron', [[-0.12, 0, 0.09], [-0.1, 0, 0.16], [0.1, 0, 0.16], [0.12, 0, 0.09]], 0.024),
  lathe('snout', [[0, 0.03], [0.1, 0.03], [0.12, 0.0], [0, 0]], 'z', [0, 0.17, 0.075], { sides: 16 }),
  twin(rod('seam', [0.02, 0.02, 0.012, 'z', 8], [0.04, 0.17, 0.106]),
    plate('snout', [[0.1, 0.25], [0.24, 0.3], [0.2, 0.17]], [0.03, 0.008, 'z'], [0, 0, 0.07])),
  plate('body', [...arc(0, -0.19, 0.14, 0, 180, 8)], [0.02, 0.004, 'z'], [0, 0, 0.07]),
  orbit(10, 'z', rod('steel', [0.016, 0.016, 0.02, 'z', 6], [0.43, 0, 0.045])),
  box('dark', [0.3, 0.3, 0.06], [0, 0, -0.03]),
];

export const TAIL_PARTS = [
  { name: 'doorTop', mirror: true, shape: DOOR_TOP, car: { p: [0.5, 2.05, -2.6], r: [0, Math.PI, 0] },
    bone: 'pelvis', bot: { p: [0.72, 0.1, -0.5], r: aim('z', [0.9, 0, -1], 'y', [0, 1, 0]) },
    gear: onBall('z', 21, 270), delay: 0.2 },
  { name: 'doorLow', mirror: true, shape: DOOR_LOW, car: { p: [0.5, 1.1, -2.6], r: [0, Math.PI, 0] },
    bone: 'upperArm', bot: { p: [0.11, -0.6, -0.46], r: [3.02, 0, -3.11] },
    gear: onBall('z', 21, 90), delay: 0.16 },
  { name: 'ladder', shape: LADDER, car: { p: [0, 1.72, -2.78], r: [0, Math.PI, 0] },
    bone: 'chest', bot: { p: [0, -0.28, -0.92], r: [0, Math.PI, 0] }, gear: inside([0, 0, 0]), delay: 0.18 },
  { name: 'drum', shape: DRUM, car: { p: [0.62, 1.0, -2.96], r: [0, Math.PI, 0] },
    bone: 'pelvis', bot: { p: [0, 0.12, -0.86], r: [0, 0, UP] }, gear: inside([0, -0.4, -0.5]), delay: 0.22 },
  { name: 'step', mirror: true, shape: STEP, car: { p: [0.6, 0.5, -2.86] },
    bone: 'foot', bot: { p: [0, -0.15, 0.16], r: [0, -UP, 0] }, gear: inside([0.4, -0.7, -0.3]), delay: 0.28 },
  { name: 'potLid', shape: POT_LID, car: { p: [-0.66, 1.2, -2.72], r: [0, Math.PI, 0] },
    bone: 'pelvis', bot: { p: [0, -0.38, 0.86], r: [-0.3, 0, 0] }, gear: inside([0, 0.5, -0.8]), delay: 0.24 },
];
