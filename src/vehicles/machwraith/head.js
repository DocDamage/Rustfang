// His head rides low behind the screen, where a rider's would, looking pleased about something.
import { bar } from '../../parts/fittings.js';
import { box, lathe, loft, plate, rod, row, tube, twin } from '../../parts/pieces.js';
import { lamellar, vents } from './shapes.js';

const bowl = (z, w, low, high) => [z, [[-w, low], [w, low], [w * 0.98, low + (high - low) * 0.45],
  [w * 0.7, low + (high - low) * 0.84], [w * 0.16, high], [-w * 0.16, high], [-w * 0.7, low + (high - low) * 0.84],
  [-w * 0.98, low + (high - low) * 0.45]]];

/** The bowl of a kabuto, drawn out backward until it looks like it is doing two hundred standing still. */
const HELM = [
  loft('body', [bowl(-0.5, 0.03, 0.16, 0.2), bowl(-0.34, 0.1, 0.08, 0.235), bowl(-0.16, 0.18, 0.01, 0.275),
    bowl(0.02, 0.2, 0.02, 0.28), bowl(0.14, 0.18, 0.06, 0.235), bowl(0.22, 0.13, 0.09, 0.16)]),
  // Ribs run front to back, orange down the middle.
  tube('shade', [[0, 0.16, 0.24], [0, 0.262, 0.12], [0, 0.29, 0.0], [0, 0.284, -0.18], [0, 0.24, -0.36],
    [0, 0.19, -0.54]], 0.02, { sides: 6 }),
  twin(tube('ink', [[0.08, 0.17, 0.2], [0.125, 0.232, 0.08], [0.13, 0.244, -0.1], [0.075, 0.206, -0.32],
    [0.02, 0.18, -0.5]], 0.009, { sides: 5 }),
  // Peak: a black brow that comes down over the eyes.
  plate('ink', [[0.0, 0.0], [0.0, 0.13], [0.09, 0.09], [0.21, -0.05], [0.2, -0.1], [0.1, -0.02]], [0.022, 0.006, 'y'],
    [0, 0.1, 0.2], { turn: [0.42, 0, -0.1] }),
  row(3, [0, 0, 0.07], rod('chrome', [0.009, 0.009, 0.014, 'x', 6], [0.2, 0.06, -0.06])),
  box('core', [0.01, 0.014, 0.16], [0.196, 0.115, -0.1], { cut: 0, glow: true })),
  vents(3, [0, -0.012, -0.045], [0.09, 0.012, 0.018], [0, 0.262, -0.2]),
];

/** Neck lames, laced, swept out like a wake. */
const SHIKORO = [
  ...lamellar([[0.09, 'ink'], [0.1, 'body'], [0.11, 'ink']], 0.09, 0.035),
  box('shade', [0.2, 0.014, 0.03], [0, 0.04, 0.24], { cut: 0 }),
];

/** Two antennae that think they are horns, and a small sun between them that is somebody's compressor wheel. */
const CREST = [
  plate('shade', [[0.03, 0.0], [0.1, 0.03], [0.2, 0.16], [0.24, 0.36], [0.215, 0.56], [0.18, 0.36], [0.12, 0.2],
    [0.03, 0.09]], [0.02, 0.007, 'z']),
  plate('core', [[0.13, 0.12], [0.19, 0.24], [0.212, 0.42], [0.17, 0.26]], [0.026, 0, 'z'], [0, 0, 0], { glow: true }),
  bar('chrome', [0.03, 0.03, 0], [0.14, 0.13, 0], 0.012),
];

const SUN = [
  lathe('chrome', [[0.05, 0.02], [0.068, 0.012], [0.068, -0.012], [0.05, -0.02]], 'z', [0, 0.05, 0], { sides: 20 }),
  lathe('core', [[0, 0.02], [0.03, 0.016], [0.05, 0], [0, -0.01]], 'z', [0, 0.05, 0], { sides: 16, glow: true }),
  ...Array.from({ length: 8 }, (_, i) => box('ink', [0.012, 0.034, 0.014], [Math.sin(i * 0.785) * 0.048,
    0.05 + Math.cos(i * 0.785) * 0.048, 0.01], { cut: 0, turn: [0, 0, 0.5 - i * 0.785] })),
  box('ink', [0.1, 0.05, 0.04], [0, -0.01, -0.02], { cut: 0.01 }),
];

/** What is under the brow: dark, except for two things. */
const FACE = [
  loft('seam', [[-0.14, [[-0.15, -0.1], [0.15, -0.1], [0.16, 0.1], [-0.16, 0.1]]],
    [0.1, [[-0.14, -0.09], [0.14, -0.09], [0.15, 0.09], [-0.15, 0.09]]],
    [0.16, [[-0.08, -0.07], [0.08, -0.07], [0.09, 0.08], [-0.09, 0.08]]]]),
  twin(rod('gun', [0.07, 0.07, 0.04, 'x', 14], [0.17, 0.0, -0.02]), rod('shade', [0.04, 0.04, 0.05, 'x', 12],
    [0.176, 0, -0.02]), rod('core', [0.018, 0.018, 0.056, 'x', 8], [0.178, 0, -0.02], { glow: true })),
];

const EYES = [
  twin(plate('core', [[0.028, -0.014], [0.12, 0.022], [0.135, 0.044], [0.07, 0.03], [0.024, 0.006]], [0.016, 0, 'z'],
    [0, 0, 0], { glow: true, turn: [0, 0.3, 0] })),
];

/** Menpo: a grin with too many teeth, and moustaches made of brake line. */
const MASK = [
  loft('ink', [[-0.14, [[-0.15, -0.09], [0.15, -0.09], [0.165, 0.05], [-0.165, 0.05]]],
    [0.06, [[-0.12, -0.14], [0.12, -0.14], [0.15, 0.05], [-0.15, 0.05]]],
    [0.17, [[-0.05, -0.15], [0.05, -0.15], [0.085, 0.04], [-0.085, 0.04]]],
    [0.2, [[-0.025, -0.13], [0.025, -0.13], [0.03, 0.06], [-0.03, 0.06]]]]),
  // Nose, cheeks, and the teeth: cream wedges clenched along a curve that goes up at the ends.
  loft('body', [[0.12, [[-0.035, -0.02], [0.035, -0.02], [0.02, 0.08], [-0.02, 0.08]]],
    [0.225, [[-0.024, -0.015], [0.024, -0.015], [0.008, 0.03], [-0.008, 0.03]]]]),
  twin(loft('shade', [[-0.1, [[0.12, -0.02], [0.17, -0.02], [0.172, 0.05], [0.12, 0.05]]],
    [0.12, [[0.05, -0.015], [0.112, -0.015], [0.118, 0.035], [0.05, 0.035]]]]),
  ...[0.016, 0.047, 0.077, 0.103, 0.123].flatMap((x, i) => [
    box('cream', [0.022, 0.03, 0.02], [x, -0.052 + i * i * 0.0025, 0.196 - i * i * 0.0065],
      { taper: [0.7, 1, 0], cut: 0,
      turn: [0, i * 0.2, 0.05 * i] }),
    box('cream', [0.022, 0.026, 0.02], [x, -0.084 + i * i * 0.0025, 0.19 - i * i * 0.0065], { cut: 0,
      turn: [0, i * 0.2, 0.05 * i] })]),
  tube('chrome', [[0.03, -0.018, 0.215], [0.09, -0.03, 0.19], [0.17, 0.02, 0.09], [0.21, 0.05, -0.02]], 0.011,
    { sides: 5 }),
  row(2, [0, 0.03, 0], box('seam', [0.03, 0.01, 0.012], [0.055, -0.125, 0.165], { cut: 0 }))),
  plate('shade', [[-0.03, -0.12], [0.03, -0.12], [0.0, -0.2]], [0.02, 0.006, 'z'], [0, 0, 0.17]),
];

const CAR = [0, 1.05, 0.62];
const on = ([x, y, z]) => [x, CAR[1] + y, CAR[2] + z];

export const HEAD_PARTS = [
  { name: 'helm', shape: HELM, car: { p: on([0, 0.13, 0]) }, bone: 'head', bot: { p: [0, 0.2, 0.0] }, delay: 0.12 },
  { name: 'shikoroBack', shape: SHIKORO, car: { p: on([0, 0.1, -0.2]), r: [-0.1, Math.PI, 0] },
    bone: 'head', bot: { p: [0, 0.24, -0.2], r: [0.6, Math.PI, 0] }, delay: 0.16 },
  { name: 'shikoroSide', mirror: true, shape: SHIKORO, car: { p: on([0.1, 0.08, -0.16]), r: [0, 2.6, -0.5] },
    bone: 'head', bot: { p: [0.18, 0.2, -0.08], r: [0.72, 1.9, 0] }, delay: 0.17 },
  { name: 'crest', mirror: true, shape: CREST, car: { p: on([0.05, 0.22, 0.02]), r: [-1.75, 0, 0] },
    bone: 'head', bot: { p: [0.02, 0.36, 0.2], r: [-0.3, 0, 0] }, delay: 0.2 },
  { name: 'sun', shape: SUN, car: { p: on([0, 0.27, 0.2]), r: [-0.6, 0, 0] },
    bone: 'head', bot: { p: [0, 0.35, 0.235], r: [-0.2, 0, 0] }, delay: 0.2 },
  { name: 'face', shape: FACE, car: { p: on([0, 0.08, 0.03]) }, bone: 'head', bot: { p: [0, 0.15, 0.03] },
    delay: 0.12 },
  { name: 'eyes', shape: EYES, car: { p: on([0, 0.1, 0.21]) }, bone: 'head', bot: { p: [0, 0.17, 0.21] }, delay: 0.13 },
  { name: 'mask', shape: MASK, gapes: 0.25, car: { p: on([0, -0.02, 0.02]) },
    bone: 'head', bot: { p: [0, 0.05, 0.03] }, delay: 0.13 },
];
