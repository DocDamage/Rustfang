// The wrecker body: diamond-plate deck, tool lockers, rear wings and tail. Same format as nose.js.
import { box, lathe, loft, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { wing } from '../../parts/curves.js';
import { band } from '../../parts/fittings.js';

const UP = Math.PI / 2;

/** A quarter of the deck, `long` metres, on its cross-bearers. */
const deck = (long) => [
  box('iron', [0.6, 0.03, long], [0, 0.02, 0], { skin: 'tread', cut: 0.008 }),
  box('dark', [0.54, 0.05, long - 0.06], [0, -0.025, 0]),
  row(4, [0, 0, long * 0.25], box('steel', [0.6, 0.075, 0.055], [0, -0.075, 0])),
  row(2, [0.4, 0, 0], box('iron', [0.05, 0.1, long - 0.04], [0, -0.09, 0])),
  box('yellow', [0.05, 0.012, long - 0.04], [-0.27, 0.036, 0], { cut: 0 }),
  // Lashing ring in a pan, bolts, and an air line clipped underneath.
  lathe('seam', [[0, 0.004], [0.07, 0.004], [0.07, 0], [0, 0]], 'y', [0.1, 0.036, long * 0.3]),
  ring('chrome', [0.045, 0.01, 'y', 9], [0.1, 0.046, long * 0.3]),
  ...[-0.42, -0.14, 0.14, 0.42].map((k) => rod('steel', [0.016, 0.016, 0.02, 'y', 6], [0.26, 0.036, long * k])),
  tube('cable', [[0.12, -0.13, -long * 0.46], [0.06, -0.15, 0], [0.12, -0.13, long * 0.46]], 0.016),
];

/** A lift-and-turn latch in its dish. */
const latch = (y, z) => [
  rod('chrome', [0.05, 0.05, 0.014, 'x', 14], [0, y, z]), box('dark', [0.018, 0.02, 0.07], [0.006, y, z], { cut: 0 }),
  box('steel', [0.022, 0.024, 0.06], [0.014, y, z], { turn: [0.5, 0, 0] }),
];

const TOOLBOX = [
  box('body', [0.36, 0.58, 0.62], [0, 0, 0], { cut: 0.03 }),
  box('shade', [0.03, 0.5, 0.54], [0.178, 0, 0], { cut: 0.012 }),
  box('body', [0.024, 0.44, 0.48], [0.192, 0, 0], { cut: 0.01 }),
  latch(0.0, 0.17).map((piece) => ({ ...piece, at: [piece.at[0] + 0.21, piece.at[1], piece.at[2]] })),
  row(2, [0, 0.3, 0], rod('steel', [0.02, 0.02, 0.09, 'y', 8], [0.196, 0, -0.262])),
  box('body', [0.012, 0.34, 0.28], [0.206, 0.02, -0.06], { decal: 'stickers' }),
  // Drain slots, step on top and a hasp with a padlock nobody has the key for.
  row(4, [0, 0, 0.09], box('seam', [0.014, 0.014, 0.06], [0.206, -0.18, 0.02], { cut: 0 })),
  box('iron', [0.34, 0.018, 0.6], [0, 0.295, 0], { skin: 'tread' }),
  box('steel', [0.03, 0.05, 0.05], [0.2, 0.245, 0.1]), box('brass', [0.035, 0.07, 0.055], [0.215, 0.18, 0.1]),
  ring('chrome', [0.022, 0.007, 'x', 10], [0.215, 0.222, 0.1]),
  box('dark', [0.04, 0.46, 0.5], [-0.19, 0, 0]), row(3, [0, 0.15, 0], box('iron', [0.03, 0.04, 0.54], [-0.205, 0, 0])),
  row(2, [0, 0, 0.5], rod('steel', [0.02, 0.02, 0.03, 'y', 6], [0.1, -0.295, 0])),
];

const LOCKER = [
  loft('body', [-0.5, 0.5].map((z) => [z, [[-0.17, -0.18], [0.17, -0.18], [0.18, -0.15], [0.18, 0.1], [0.12, 0.17],
    [-0.12, 0.17], [-0.17, 0.12]]])),
  // Lid, piano hinge, and the plates of everyone who parked badly nailed to the door.
  box('shade', [0.02, 0.22, 0.92], [0.18, -0.03, 0], { cut: 0.008 }),
  box('stripe', [0.012, 0.19, 0.86], [0.192, -0.03, 0], { cut: 0, decal: 'gallowsPlates' }),
  box('chrome', [0.026, 0.02, 0.92], [0.183, 0.094, 0]), row(9, [0, 0, 0.1], rod('steel', [0.014, 0.014, 0.05, 'z', 6],
    [0.196, 0.094, 0])),
  box('iron', [0.24, 0.014, 0.94], [0, 0.174, 0], { skin: 'tread' }),
  row(2, [0, 0, 0.56], box('chrome', [0.03, 0.06, 0.06], [0.194, -0.145, 0])),
  row(2, [0, 0, 0.56], rod('steel', [0.014, 0.014, 0.05, 'z', 6], [0.212, -0.15, 0])),
  // End caps, corner bolts and the open back with spanners clipped in it.
  row(2, [0, 0, 1.0], box('shade', [0.3, 0.27, 0.02], [0, -0.02, 0])),
  box('dark', [0.03, 0.28, 0.9], [-0.18, -0.02, 0]),
  row(5, [0, 0, 0.16], box('chrome', [0.02, 0.2, 0.03], [-0.2, -0.02, 0], { taper: [1, 1.5, 0] })),
  row(5, [0, 0, 0.16], rod('chrome', [0.036, 0.036, 0.024, 'x', 7], [-0.2, 0.09, 0])),
  row(2, [0, 0.2, 0], box('steel', [0.03, 0.03, 0.9], [-0.205, -0.02, 0])),
];

const BEDSIDE = [
  box('body', [0.09, 0.34, 1.12], [0, 0, 0], { cut: 0.02 }),
  box('shade', [0.03, 0.05, 1.12], [0.045, -0.13, 0]),
  box('hazard', [0.012, 0.075, 1.04], [0.051, 0.1, 0], { cut: 0 }),
  // Stake pockets, rope hooks and the top rail.
  row(4, [0, 0, 0.34], box('shade', [0.035, 0.24, 0.07], [0.055, -0.035, 0])),
  row(3, [0, 0, 0.34], tube('steel', [[0.05, -0.06, 0], [0.1, -0.07, 0], [0.1, -0.12, 0.0], [0.07, -0.13, 0]], 0.013,
    { sides: 6 })),
  rod('chrome', [0.03, 0.03, 1.1, 'z', 10], [0, 0.235, 0]),
  row(4, [0, 0, 0.34], rod('steel', [0.022, 0.022, 0.08, 'y', 8], [0, 0.195, 0])),
  row(4, [0, 0, 0.34], box('steel', [0.08, 0.08, 0.03], [0, 0.235, 0], { cut: 0.015 })),
  box('body', [0.012, 0.12, 0.12], [0.052, -0.05, 0.17], { decal: 'gallowsClock' }),
  box('dark', [0.02, 0.26, 1.04], [-0.05, 0, 0]), row(4, [0, 0, 0.3], box('iron', [0.03, 0.3, 0.05], [-0.06, 0, 0])),
];

const FENDER = [
  wing({ inside: -0.28, hub: [0, -0.38], clear: 0.57, line: [[-0.72, -0.2, 0.17], [-0.62, -0.02, 0.21],
    [-0.45, 0.14, 0.24], [-0.22, 0.22, 0.255], [0, 0.24, 0.26], [0.22, 0.22, 0.255], [0.45, 0.14, 0.24],
    [0.6, 0.02, 0.21], [0.68, -0.12, 0.18]] }),
  // Chrome gravel guard, reflector and step.
  box('chrome', [0.03, 0.2, 0.03], [0.2, -0.25, 0.62]),
  lathe('chrome', [[0, 0.03], [0.05, 0.025], [0.055, 0], [0, 0]], 'x', [0.2, -0.05, -0.55]),
  lathe('amber', [[0, 0.045], [0.03, 0.04], [0.04, 0.026], [0, 0.02]], 'x', [0.2, -0.05, -0.55], { glow: true }),
  box('iron', [0.3, 0.02, 0.36], [-0.05, 0.235, 0], { skin: 'tread' }),
  row(2, [0.24, 0, 0], rod('steel', [0.016, 0.016, 0.02, 'y', 6], [-0.05, 0.248, 0.14])),
  row(2, [0.24, 0, 0], rod('steel', [0.016, 0.016, 0.02, 'y', 6], [-0.05, 0.248, -0.14])),
];

const TAIL_END = [
  box('body', [0.94, 0.3, 0.1], [0, 0, 0], { cut: 0.025 }),
  box('hazard', [0.9, 0.09, 0.012], [0, -0.09, -0.052], { cut: 0 }),
  // Lamp cluster in a chrome frame.
  box('chrome', [0.32, 0.14, 0.04], [0.24, 0.055, -0.055]),
  row(2, [0.15, 0, 0], lathe('amber', [[0, -0.05], [0.03, -0.045], [0.056, -0.02], [0.056, 0], [0, 0]], 'z',
    [0.24, 0.055, -0.07], { glow: true })),
  row(2, [0.15, 0, 0], band('chrome', 0.056, 0.02, 'z', [0.24, 0.055, -0.078])),
  // Towing eye, chain slot and air couplings.
  box('iron', [0.12, 0.14, 0.05], [-0.18, 0.05, -0.06]), ring('steel', [0.05, 0.018, 'x', 12], [-0.18, 0.04, -0.11]),
  rod('brass', [0.024, 0.024, 0.05, 'z', 8], [-0.02, 0.07, -0.07]),
  rod('brass', [0.024, 0.024, 0.05, 'z', 8], [0.045, 0.07, -0.07]),
  row(4, [0.27, 0, 0], rod('steel', [0.015, 0.015, 0.02, 'z', 6], [0, -0.025, -0.05])),
  // Step bumper.
  box('steel', [0.92, 0.09, 0.2], [0, -0.21, -0.02]), box('iron', [0.88, 0.014, 0.18], [0, -0.158, -0.03],
    { skin: 'tread' }),
  box('dark', [0.86, 0.24, 0.05], [0, 0, 0.065]), row(4, [0.22, 0, 0], box('iron', [0.05, 0.28, 0.04], [0, 0, 0.09])),
];

const TAILBOARD = [
  box('body', [1.42, 0.32, 0.06], [0, 0, 0], { cut: 0.02 }),
  box('stripe', [1.34, 0.26, 0.012], [0, 0, -0.034], { cut: 0, decal: 'gallowsSlogan' }),
  twin(box('chrome', [0.05, 0.34, 0.08], [0.7, 0, 0]), rod('chrome', [0.02, 0.02, 0.1, 'x', 8], [0.76, 0.1, 0]),
    rod('steel', [0.016, 0.016, 0.02, 'z', 6], [0.7, 0.12, -0.045]),
    rod('steel', [0.016, 0.016, 0.02, 'z', 6], [0.7, -0.12, -0.045]),
    ring('steel', [0.026, 0.008, 'z', 10], [0.62, 0.17, 0])),
  rod('chrome', [0.022, 0.022, 1.34, 'x', 8], [0, 0.17, 0]),
  box('dark', [1.26, 0.22, 0.03], [0, 0, 0.035]), row(5, [0.26, 0, 0], box('iron', [0.05, 0.28, 0.03], [0, 0, 0.045])),
];

export const BED_PARTS = [
  { name: 'deckFront', mirror: true, shape: deck(0.98), car: { p: [0.31, 1.0, -0.9] },
    bone: 'thigh', bot: { p: [0.02, -0.5, -0.26], r: [UP, 0, Math.PI] }, delay: 0.16 },
  { name: 'deckRear', mirror: true, shape: deck(1.06), car: { p: [0.31, 1.0, -1.97] },
    bone: 'calf', bot: { p: [-0.2, -0.45, -0.02], r: [UP, 0, UP] }, delay: 0.22 },
  { name: 'toolbox', mirror: true, shape: TOOLBOX, car: { p: [0.86, 0.74, -0.62] },
    bone: 'pelvis', bot: { p: [0.72, -0.1, 0.06], r: [0, 0, 0.12] }, delay: 0.16 },
  { name: 'locker', mirror: true, shape: LOCKER, car: { p: [0.8, 1.23, -0.86] },
    bone: 'calf', bot: { p: [0.02, -0.46, 0.26], r: [UP, 0, UP] }, delay: 0.24 },
  { name: 'bedside', mirror: true, shape: BEDSIDE, car: { p: [0.9, 1.23, -1.95] },
    bone: 'chest', bot: { p: [0.62, -0.3, -0.5], r: [UP, 0, 0] }, delay: 0.18 },
  { name: 'fender', mirror: true, shape: FENDER, car: { p: [0.82, 0.86, -1.62] },
    bone: 'thigh', bot: { p: [0.14, -0.46, 0.14], r: [UP, 0, 0] }, delay: 0.2 },
  { name: 'tailEnd', mirror: true, shape: TAIL_END, car: { p: [0.5, 0.86, -2.54] },
    bone: 'pelvis', bot: { p: [0.4, 0.06, -0.42], r: [0, 0, 0] }, delay: 0.26 },
  { name: 'tailboard', shape: TAILBOARD, car: { p: [0, 1.22, -2.54] },
    bone: 'pelvis', bot: { p: [0, 0.1, 0.6], r: [0, Math.PI, 0] }, delay: 0.28 },
];
