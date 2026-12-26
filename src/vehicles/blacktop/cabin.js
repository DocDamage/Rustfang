// Everything behind the driver: a small dark greenhouse under a cream roof, the long fall of the tail, one red line
// from side to side, and the spikes. Same format as nose.js.
import { box, lathe, loft, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

const house = (low, wide, high, top, crown = 0.03) => [[-low, -0.03], [low, -0.03], [low, 0.02], [wide, high],
  [top, high + crown], [-top, high + crown], [-wide, high], [-low, 0.02]];

/** Glass all round, and a roof the colour of a road marking with his crest on it. */
const CABIN = [
  loft('glass', [[-0.44, house(0.66, 0.5, 0.27, 0.42, 0)], [0.0, house(0.67, 0.51, 0.29, 0.44, 0)],
    [0.44, house(0.66, 0.49, 0.28, 0.42, 0)]]),
  loft('bone', [[-0.5, [[-0.46, 0.255], [0.46, 0.255], [0.44, 0.3], [-0.44, 0.3]]],
    [-0.36, [[-0.51, 0.26], [0.51, 0.26], [0.47, 0.33], [-0.47, 0.33]]],
    [0.3, [[-0.52, 0.27], [0.52, 0.27], [0.47, 0.345], [-0.47, 0.345]]],
    [0.47, [[-0.48, 0.262], [0.48, 0.262], [0.45, 0.3], [-0.45, 0.3]]]]),
  box('bone', [0.52, 0.012, 0.52], [0, 0.345, -0.03], { cut: 0, decal: 'blackCrest' }),
  twin(tube('bronze', [[0.515, 0.265, -0.48], [0.535, 0.275, 0], [0.5, 0.268, 0.46]], 0.012, { sides: 5 }),
    // Pillars, a window line, and quarter vents with three slats.
    tube('body', [[0.66, 0.02, 0.12], [0.51, 0.27, 0.06]], 0.024, { sides: 5 }),
    plate('body', [[-0.46, -0.02], [-0.16, -0.02], [-0.26, 0.29], [-0.46, 0.29]], [0.03, 0.006, 'x'], [0.6, 0, 0],
      { turn: [0, 0, 0.5] }),
    row(3, [0, 0.0, 0.05], box('seam', [0.02, 0.17, 0.02], [0.612, 0.12, -0.33], { cut: 0, turn: [0, 0, 0.5] })),
    box('bronze', [0.022, 0.018, 0.88], [0.674, 0.012, 0], { cut: 0.004 }),
    row(3, [0, 0, 0.36], rod('steel', [0.01, 0.01, 0.014, 'y', 5], [0.46, 0.338, 0]))),
  // Underneath: hoops of a cage, which make a decent set of shoulder blades.
  box('dark', [1.22, 0.04, 0.8], [0, -0.05, 0], { cut: 0 }),
  row(3, [0, 0, 0.3], box('iron', [1.1, 0.06, 0.06], [0, -0.075, 0], { cut: 0.01 })),
];

/** A raked screen that runs down to nothing. */
const SCREEN = [
  loft('glass', [[-0.27, house(0.64, 0.47, 0.265, 0.4, 0.0)], [0.02, house(0.63, 0.55, 0.13, 0.5, 0.0)],
    [0.26, house(0.6, 0.59, 0.024, 0.56, 0.0)]]),
  twin(tube('body', [[0.47, 0.268, -0.26], [0.56, 0.135, 0.02], [0.6, 0.022, 0.25]], 0.024, { sides: 5 }),
    tube('shade', [[0.1, 0.03, 0.25], [0.26, 0.09, 0.12], [0.36, 0.16, -0.02]], 0.009, { sides: 4 })),
  row(2, [0.36, 0, 0], rod('shade', [0.02, 0.02, 0.03, 'y', 8], [-0.08, 0.035, 0.25])),
  box('shade', [1.14, 0.05, 0.07], [0, -0.0, 0.27], { cut: 0.012 }),
  row(7, [0.13, 0, 0], box('seam', [0.08, 0.01, 0.03], [0, 0.028, 0.275], { cut: 0 })),
];

const back = (w, side, top) => [[-w, -0.12], [w, -0.12], [w, side], [w * 0.72, top], [-w * 0.72, top], [-w, side]];

/** The fall: louvres, then a flat lid, then a lip that flicks up. Hung from his belt it is a coat. */
const FASTBACK = [
  loft('body', [[-0.62, back(0.64, -0.03, 0.03)], [-0.5, back(0.65, 0.0, 0.055)], [0.05, back(0.66, 0.04, 0.17)],
    [0.56, back(0.65, 0.05, 0.31)]]),
  box('seam', [0.86, 0.014, 0.66], [0, 0.222, 0.24], { cut: 0, turn: [0.265, 0, 0] }),
  row(7, [0, -0.025, -0.09], box('shade', [0.86, 0.016, 0.085], [0, 0.238, 0.25], { cut: 0.004,
    turn: [0.02, 0, 0] })),
  twin(box('body', [0.05, 0.03, 0.68], [0.45, 0.232, 0.24], { cut: 0.008, turn: [0.265, 0, 0] })),
  // The lip, with a bronze edge, and a cream stripe that stops short of it.
  loft('body', [[-0.68, [[-0.62, 0.03], [0.62, 0.03], [0.6, 0.1], [-0.6, 0.1]]],
    [-0.46, [[-0.6, 0.02], [0.6, 0.02], [0.57, 0.062], [-0.57, 0.062]]]]),
  box('bronze', [1.2, 0.02, 0.024], [0, 0.098, -0.678], { cut: 0.004 }),
  box('bone', [0.13, 0.01, 0.34], [0, 0.102, -0.26], { cut: 0, turn: [0.21, 0, 0] }),
  box('shade', [0.02, 0.014, 0.12], [0, 0.104, -0.26], { cut: 0, turn: [0.21, 0, 0] }),
  // Lining and hinges.
  box('leather', [1.1, 0.03, 1.06], [0, -0.13, -0.03], { cut: 0.01 }),
  row(4, [0, 0, 0.26], box('dark', [1.08, 0.02, 0.02], [0, -0.15, -0.03], { cut: 0 })),
  twin(box('bronze', [0.08, 0.05, 0.05], [0.4, -0.12, 0.54], { cut: 0.01 })),
];

/** Half the tail: a dark panel with one thin lamp the whole width of it. */
const TAIL = [
  loft('shade', [[-0.08, [[-0.42, -0.13], [0.38, -0.13], [0.42, 0.0], [0.36, 0.13], [-0.42, 0.13]]],
    [0.08, [[-0.42, -0.14], [0.4, -0.14], [0.45, 0.0], [0.39, 0.15], [-0.42, 0.15]]]]),
  box('brake', [0.74, 0.03, 0.02], [-0.03, 0.045, -0.084], { glow: true, cut: 0.004 }),
  box('bronze', [0.78, 0.012, 0.02], [-0.02, 0.078, -0.082], { cut: 0 }),
  row(9, [0.08, 0, 0], box('seam', [0.05, 0.05, 0.012], [-0.04, -0.03, -0.08], { cut: 0 })),
  // Slim bumper blade, rolled under.
  plate('body', [[-0.42, -0.05], [-0.42, 0.06], [0.4, 0.06], [0.47, -0.05]], [0.05, 0.014, 'y'], [0, -0.125, -0.07]),
  box('bronze', [0.82, 0.014, 0.014], [0.0, -0.125, -0.13], { cut: 0 }),
  box('iron', [0.7, 0.22, 0.04], [-0.02, 0, 0.09], { cut: 0.01 }),
  row(3, [0.24, 0, 0], rod('steel', [0.018, 0.018, 0.04, 'z', 6], [-0.02, 0.03, 0.115])),
];

/** What he has for people who follow too closely: six in a rack, all facing the way he has been. */
const SPIKES = [
  loft('shade', [[-0.14, [[-0.4, -0.11], [0.4, -0.11], [0.42, 0.09], [-0.42, 0.09]]],
    [0.16, [[-0.36, -0.06], [0.36, -0.06], [0.42, 0.09], [-0.42, 0.09]]]]),
  ...[-0.3, -0.18, -0.06, 0.06, 0.18, 0.3].map((x) => [
    rod('bronze', [0.042, 0.042, 0.03, 'z', 12], [x, -0.01, -0.145]),
    lathe('chrome', [[0, -0.27], [0.012, -0.22], [0.026, -0.13], [0, -0.13]].reverse(), 'z', [x, -0.01, 0],
      { sides: 8 })]),
  twin(plate('body', [[-0.12, -0.12], [-0.12, 0.08], [0.14, 0.08], [0.1, -0.06]], [0.02, 0.005, 'x'],
    [0.425, 0, 0]),
  rod('steel', [0.014, 0.014, 0.03, 'x', 6], [0.435, 0.0, 0])),
  row(5, [0.12, 0, 0], box('iron', [0.016, 0.07, 0.1], [0, -0.13, -0.06], { cut: 0 })),
];

const PLATE = [
  box('bone', [0.4, 0.13, 0.014], [0, 0, 0], { cut: 0.005, decal: 'blackPlate', turn: [0, Math.PI, 0] }),
  box('bronze', [0.43, 0.16, 0.016], [0, 0, 0.01], { cut: 0.006 }),
  twin(rod('chrome', [0.01, 0.01, 0.02, 'z', 6], [0.17, 0.04, -0.008])),
];

/** Two thin buckets, facing the same way as everything else in here: forward, without comment. */
const SEAT = [
  loft('leather', [[-0.2, [[-0.15, -0.1], [0.15, -0.1], [0.16, 0.26], [0.1, 0.36], [-0.1, 0.36], [-0.16, 0.26]]],
    [-0.12, [[-0.18, -0.14], [0.18, -0.14], [0.19, 0.14], [0.13, 0.2], [-0.13, 0.2], [-0.19, 0.14]]],
    [0.22, [[-0.17, -0.14], [0.17, -0.14], [0.18, -0.02], [0.1, -0.05], [-0.1, -0.05], [-0.18, -0.02]]]]),
  twin(box('silk', [0.04, 0.24, 0.02], [0.07, 0.2, -0.115], { cut: 0, turn: [-0.42, 0, 0] })),
  box('iron', [0.24, 0.04, 0.34], [0, -0.16, 0.03], { cut: 0.008 }),
];

export const CABIN_PARTS = [
  { name: 'cabin', shape: CABIN, car: { p: [0, 0.86, -0.52] },
    bone: 'chest', bot: { p: [0, 0.16, -0.36], r: [-UP + 0.12, 0, 0] }, delay: 0.08 },
  { name: 'screen', shape: SCREEN, car: { p: [0, 0.86, 0.18] },
    bone: 'chest', bot: { p: [0, -0.52, 0.18], r: [UP + 0.1, 0, 0] }, delay: 0.06 },
  { name: 'fastback', shape: FASTBACK, car: { p: [0, 0.86, -1.52] },
    bone: 'pelvis', bot: { p: [0, -0.46, -0.42], r: [-UP + 0.2, 0, 0] }, delay: 0.2 },
  { name: 'tail', mirror: true, shape: TAIL, car: { p: [0.42, 0.68, -2.26] },
    bone: 'calf', bot: { p: [0, -0.46, 0.24], r: [0, Math.PI, UP] }, delay: 0.24 },
  { name: 'spikes', shape: SPIKES, car: { p: [0, 0.42, -2.12] },
    bone: 'chest', bot: { p: [0, 0.74, -0.34], r: [0.3, 0, 0] }, delay: 0.22 },
  { name: 'plate', shape: PLATE, car: { p: [0, 0.62, -2.37] },
    bone: 'pelvis', bot: { p: [0, 0.14, -0.5], r: [0.1, 0, 0] }, delay: 0.26 },
  { name: 'seat', mirror: true, shape: SEAT, car: { p: [0.3, 0.56, -0.5] },
    bone: 'chest', bot: { p: [0.3, 0.02, -0.16], r: [0, 0, 0] }, delay: 0.1 },
];
