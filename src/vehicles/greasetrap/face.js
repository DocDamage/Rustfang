// The truck's grinning face: windscreens, light-box sign, grille, lamps and mallet bumpers. Same format as sides.js.
import { letters } from '../../parts/letters.js';
import { lathe, orbit, plate, row, twin } from '../../parts/pieces.js';
import { aim, inside, onBall } from './place.js';
import { band, box, rod, tube } from './stock.js';
import { bulb, rivets } from './trimmings.js';

const UP = Math.PI / 2;

const WINDSCREEN = [
  box('trim', [0.94, 0.94, 0.06], [0, 0, -0.02]),
  box('glass', [0.84, 0.82, 0.05], [0, 0, 0.016], { decal: 'glare' }),
  twin(box('body', [0.09, 1.0, 0.13], [0.465, 0, 0])), rod('body', [0.07, 0.07, 1.02, 'y', 8], [0.54, 0, -0.01]),
  box('body', [0.86, 0.1, 0.13], [0, 0.455, 0]), box('body', [0.86, 0.1, 0.15], [0, -0.455, 0.01]),
  twin(box('rubber', [0.022, 0.82, 0.03], [0.41, 0, 0.042])), row(2, [0, 0.79, 0], box('rubber', [0.84, 0.022, 0.03],
    [0, 0, 0.042])),
  rivets(5, [0, 0.2, 0], [0.465, 0, 0.068], 'z'), rivets(5, [0, 0.2, 0], [-0.465, 0, 0.068], 'z'),
  // Sun strip with a warning to low bridges, and a wiper that only smears.
  box('trim', [0.82, 0.15, 0.014], [0, 0.32, 0.046]), letters('cream', 'TOOT', 0.1, [0, 0.32, 0.054]),
  tube('iron', [[0.24, -0.45, 0.09], [0.16, -0.3, 0.075], [0.03, -0.1, 0.06]], 0.013, { sides: 5 }),
  box('rubber', [0.022, 0.56, 0.026], [0.03, -0.1, 0.055], { turn: [0, 0, 0.75], cut: 0.004 }),
  rod('dark', [0.035, 0.04, 0.05, 'z', 10], [0.24, -0.455, 0.09]),
  // A pair of fuzzy dice, seen from both sides of the glass.
  tube('cream', [[-0.24, 0.25, 0.044], [-0.25, 0.12, 0.05], [-0.24, 0.02, 0.05]], 0.005, { sides: 4 }),
  box('pig', [0.085, 0.085, 0.05], [-0.24, 0.0, 0.056], { turn: [0, 0, 0.3] }),
  box('pig', [0.085, 0.085, 0.05], [-0.15, -0.06, 0.056], { turn: [0, 0, -0.2] }),
  row(2, [0.03, 0.03, 0], rod('trim', [0.009, 0.009, 0.01, 'z', 6], [-0.24, 0.0, 0.083])),
  row(2, [0.03, -0.03, 0], rod('trim', [0.009, 0.009, 0.01, 'z', 6], [-0.15, -0.06, 0.083])),
  box('dark', [0.84, 0.84, 0.05], [0, 0, -0.07]), row(3, [0, 0.27, 0], box('iron', [0.86, 0.05, 0.05], [0, 0, -0.1])),
];

// Light box over the windscreens: the last thing many hatchbacks read.
const CROWN = [
  box('body', [2.12, 0.4, 0.2], [0, 0, -0.03], { taper: [0.97, 0.8, 0.0] }),
  box('trim', [1.98, 0.3, 0.04], [0, 0, 0.07]),
  letters('cream', 'GREASE TRAP', 0.2,
    [0, 0, 0.095]).map((dot) => ({ ...dot, size: [dot.size[0], dot.size[1], 0.03] })),
  row(2, [0, 0.31, 0], box('chrome', [2.04, 0.026, 0.06], [0, 0, 0.075], { cut: 0.008 })),
  twin(box('chrome', [0.026, 0.32, 0.06], [1.0, 0, 0.075], { cut: 0.008 })),
  bulb([0, 0.19, 0.02], 0.03).map((piece) => row(13, [0.158, 0, 0], piece)),
  // Marker lamps on the cab lip.
  row(5, [0.42, 0, 0], lathe('amber', [[0, 0.05], [0.035, 0.035], [0.05, 0], [0, 0]], 'z', [0, -0.245, 0.02],
    { sides: 9, glow: true })),
  box('shade', [2.06, 0.07, 0.12], [0, -0.225, -0.03]), box('dark', [1.9, 0.3, 0.06], [0, 0, -0.15]),
  row(6, [0.34, 0, 0], box('iron', [0.05, 0.32, 0.05], [0, 0, -0.18])),
];

const LIP = [[-0.53, 0.24], [-0.2, 0.235], [0.0, 0.28], [0.11, 0.36]];
const GUM = [[-0.53, -0.27], [-0.25, -0.26], [-0.02, -0.18], [0.1, 0.02], [0.13, 0.2]];
const TEETH = [[-0.46, 0.2, 'tooth'], [-0.33, 0.21, 'tooth'], [-0.2, 0.19, 'brass'], [-0.07, 0.21, 'tooth'],
  [0.045, 0.15, 'tooth']];

// Half a toothy grille in a pressed pink face. The grin runs up at the outer corner.
const GRIN = [
  box('body', [1.06, 0.13, 0.16], [0, 0.375, 0]), box('body', [1.06, 0.12, 0.16], [0, -0.37, 0]),
  box('body', [0.4, 0.66, 0.15], [0.33, 0, 0]),
  // The ledge under the windscreen, with its heater vents.
  box('body', [1.06, 0.06, 0.38], [0, 0.44, -0.12], { cut: 0.02 }),
  row(6, [0.14, 0, 0], box('seam', [0.09, 0.012, 0.16],
    [0, 0.47, -0.1])),
  plate('body', [[0.14, -0.32], [-0.12, -0.32], [0.14, 0.02]], [0.14, 0.012, 'z']),
  box('seam', [0.7, 0.68, 0.05], [-0.18, 0.0, -0.05]), box('iron', [0.68, 0.62, 0.02], [-0.18, 0, -0.012],
    { skin: 'mesh', cut: 0 }),
  row(9, [0, 0.062, 0], box('steel', [0.68, 0.012, 0.03], [-0.18, 0, 0.0], { cut: 0 })),
  // Teeth: uppers and an underbite, one of them gold.
  TEETH.map(([x, high, color], i) => box(color, [0.115, high, 0.07], [x, 0.24 - high / 2 + (i === 4 ? 0.07 : 0), 0.05],
    { taper: [1.14, 1.3, 0], cut: 0.018 })),
  TEETH.slice(0, 4).map(([x, high], i) => box('tooth', [0.115, high * 0.92, 0.07], [x + 0.05,
    -0.25 + high / 2 + [0, 0.005, 0.03, 0.12][i], 0.05], { taper: [0.78, 0.7, 0], cut: 0.018 })),
  tube('chrome', LIP.map(([x, y]) => [x, y, 0.085]), 0.032, { sides: 8 }),
  tube('chrome', GUM.map(([x, y]) => [x, y, 0.085]), 0.032, { sides: 8 }),
  // Pressed swage line, bolts and backing.
  box('shade', [1.0, 0.03, 0.03], [0, 0.42, 0.08], { cut: 0.008 }), rivets(7, [0.155, 0, 0], [0, 0.365, 0.082], 'z'),
  rivets(7, [0.155, 0, 0], [0, -0.385, 0.082], 'z'),
  box('dark', [1.0, 0.72, 0.05], [0, 0, -0.1]), row(4, [0.27, 0, 0], box('iron', [0.05, 0.7, 0.05], [0, 0, -0.13])),
];

// A round lamp under a heavy, unimpressed eyelid.
const HEADLAMP = [
  lathe('body', [[0.1, -0.16], [0.21, -0.12], [0.255, -0.02], [0.255, 0.06], [0.215, 0.09], [0.2, 0.0], [0.1, -0.1]],
    'z', [0, 0, 0], { sides: 22 }),
  lathe('chrome', [[0.2, 0.05], [0.222, 0.05], [0.222, 0.11], [0.19, 0.12], [0.175, 0.06]], 'z', [0, 0, 0],
    { sides: 22 }),
  lathe('lamp', [[0, 0.12], [0.09, 0.11], [0.18, 0.06], [0.18, 0.0], [0, -0.02]], 'z', [0, 0, 0],
    { sides: 18, glow: true }),
  row(3, [0.11, 0, 0], box('steel', [0.012, 0.37, 0.018], [0, 0, 0.125], { cut: 0 })),
  // The lid: slices of a half cylinder, hanging lower toward the middle of the face.
  ...[-60, -36, -12, 12, 36, 60].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return box('body', [0.115, 0.05, 0.2], [Math.sin(a) * 0.245, Math.cos(a) * 0.245, 0.09], { turn: [0.1, 0, -a] });
  }),
  box('shade', [0.46, 0.11, 0.05], [0, 0.115, 0.135], { turn: [-0.2, 0, 0.24], cut: 0.015 }),
  orbit(8, 'z', rod('steel', [0.012, 0.012, 0.02, 'z', 6], [0.235, 0, 0.075])),
  box('chrome', [0.2, 0.09, 0.05], [0, -0.3, 0.0]), box('amber', [0.16, 0.055, 0.03], [0, -0.3, 0.026], { glow: true }),
];

const spikes = (columns, rows, step, size, z) => row(rows, [0, step, 0],
  rod('chrome', [0.004, size, size * 1.3, 'z', 4],
  [0, 0, z], { turn: [0, 0, Math.PI / 4] })).flatMap((spike) => row(columns, [step, 0, 0], spike));

// Half a bumper: a meat mallet as wide as a door. Underneath the robot's fist it is the knuckles.
const MALLET = [
  box('tin', [0.96, 0.36, 0.26], [0, 0, 0], { cut: 0.035 }),
  box('steel', [0.9, 0.3, 0.05], [0, 0, 0.14]), spikes(8, 3, 0.107, 0.066, 0.2),
  twin(box('steel', [0.07, 0.4, 0.3], [0.33, 0, -0.01], { cut: 0.02 }),
    row(2, [0, 0.2, 0], rod('iron', [0.026, 0.026, 0.03, 'z', 6], [0.33, 0, 0.15]))),
  box('iron', [0.8, 0.02, 0.2], [0, 0.185, -0.01], { skin: 'tread' }),
  rod('wood', [0.07, 0.085, 0.2, 'z', 12], [0, 0, -0.22]), band('steel', 0.1, 0.04, 'z', [0, 0, -0.15], 12),
  box('body', [0.44, 0.13, 0.02], [0, 0.0, -0.132], { cut: 0.004 }),
];

const NAME_PLATE = [
  box('chrome', [0.6, 0.24, 0.03]), box('cream', [0.56, 0.2, 0.03], [0, 0, 0.012]),
  letters('trim', 'EAT YOU', 0.105, [0, 0.01, 0.032]), rivets(2, [0.5, 0, 0], [0, 0.075, 0.03], 'z'),
  // Tow hook with something still on it.
  tube('iron', [[0, -0.12, -0.02], [0, -0.2, 0.02], [0.05, -0.27, 0.04], [0.02, -0.33, 0.05], [-0.05, -0.29, 0.05]],
    0.026), box('steel', [0.14, 0.05, 0.06], [0, -0.12, -0.01]),
  box('body', [0.1, 0.05, 0.03], [0.02, -0.36, 0.06], { turn: [0, 0, 0.5] }),
];

export const FACE_PARTS = [
  { name: 'windscreen', mirror: true, shape: WINDSCREEN, car: { p: [0.52, 2.0, 2.5], r: [-0.13, 0, 0] },
    bone: 'chest', bot: { p: [0.72, 0.5, 0.62], r: aim('z', [0.4, 0.25, 1], 'y', [0, 1, 0]) },
    gear: onBall('z', 62, 150, { turn: 90 }), delay: 0.04 },
  { name: 'crown', shape: CROWN, car: { p: [0, 2.68, 2.42], r: [-0.06, 0, 0] },
    bone: 'chest', bot: { p: [0, 1.48, -0.44], r: [-0.68, 0, 0] },
    gear: inside([0, 0.6, 0.5]), delay: 0.02 },
  { name: 'grin', mirror: true, shape: GRIN, car: { p: [0.53, 1.03, 2.68] },
    bone: 'pelvis', bot: { p: [0.51, -0.1, 1.1], r: [-0.25, 0.22, 0] },
    gear: onBall('z', 62, 30, { turn: 90 }), delay: 0.06 },
  { name: 'headlamp', mirror: true, shape: HEADLAMP, car: { p: [0.86, 1.12, 2.8] },
    bone: 'chest', bot: { p: [1.18, 0.86, 0.5], r: [-0.55, 0.3, 0] },
    gear: inside([0.6, -0.4, 0.8]), delay: 0.06 },
  { name: 'mallet', mirror: true, shape: MALLET, car: { p: [0.51, 0.5, 2.86] },
    bone: 'hand', bot: { p: [0, -0.62, 0], r: [UP, 0, 0] },
    gear: inside([0.45, -0.55, 0.7]), delay: 0.1 },
  { name: 'namePlate', shape: NAME_PLATE, car: { p: [0, 0.52, 3.06] },
    bone: 'chest', bot: { p: [0, -0.52, 1.36], r: [-0.51, 0, 0] },
    gear: inside([0, -0.5, 0.8]), delay: 0.12 },
];
