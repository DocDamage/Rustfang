// The front third: a beak nobody asked for, the hull it sits on, and the canopy that turns out to be a visor.
import { band } from '../../parts/fittings.js';
import { ram } from '../../parts/mechanics.js';
import { box, lathe, loft, plate, rod, row, tube, twin } from '../../parts/pieces.js';
import { keel, lacing, lame, slab, vane } from './shapes.js';

const UP = Math.PI / 2;

const NOSE = [
  loft('body', [[0, keel(0.3, -0.2, -0.02, 0.15)], [0.42, keel(0.2, -0.17, -0.04, 0.09)],
    [0.82, keel(0.085, -0.12, -0.06, 0.0)]]),
  loft('warn', [[0.82, keel(0.085, -0.12, -0.06, 0.0)], [1.08, keel(0.012, -0.1, -0.09, -0.07, 0.005)]]),
  rod('edge', [0.006, 0.014, 0.34, 'z', 6], [0, -0.085, 1.2]),
  // Chevron down the ridge, vents either side, a seam where the tip comes off.
  ...[0.12, 0.3, 0.48].flatMap((z, i) => twin(box('shade', [0.15 - i * 0.03, 0.012, 0.05], [0.055 - i * 0.008,
    0.148 - i * 0.034, z], { turn: [0.14, 0.7, -0.3], cut: 0 }))),
  twin(row(3, [0, 0, 0.08], box('seam', [0.03, 0.05, 0.03], [0.225, 0.06, 0.16], { turn: [0.3, 0, 0.7], cut: 0 })),
    box('plasma', [0.012, 0.022, 0.4], [0.222, -0.04, 0.3], { turn: [0, -0.24, 0], glow: true, cut: 0 }),
    lame('shade', 0.1, 0.02, 0.36, -0.13, 0.05)),
  box('dark', [0.44, 0.24, 0.04], [0, -0.03, -0.01], { cut: 0.02 }),
];

const BREAST = [
  loft('body', [[-0.52, keel(0.56, -0.24, -0.02, 0.16)], [-0.1, keel(0.5, -0.25, -0.02, 0.18)],
    [0.5, keel(0.31, -0.21, -0.02, 0.16)]]),
  // Cuirass plates: navy over silver, laced down each side.
  loft('shade', [[-0.5, [[-0.3, 0.165], [0.3, 0.165], [0.2, 0.2], [-0.2, 0.2]]],
    [0.34, [[-0.1, 0.17], [0.1, 0.17], [0.05, 0.2], [-0.05, 0.2]]]]),
  twin(row(4, [-0.04, 0, 0.19], box('seam', [0.3, 0.02, 0.022], [0.3, 0.13, -0.04], { turn: [0, 0.2, -0.42], cut: 0 })),
    row(4, [-0.045, 0, 0.19], box('cord', [0.05, 0.03, 0.05], [0.37, 0.105, -0.13], { turn: [0, 0.2, -0.42], cut: 0 })),
    // Gills: this is where the front lift fans breathe.
    row(4, [-0.022, 0, 0.07], box('night', [0.02, 0.1, 0.04], [0.49, 0.03, -0.26], { turn: [0, 0.35, 0.75], cut: 0 })),
    box('plasma', [0.014, 0.024, 0.54], [0.478, -0.045, 0.05], { turn: [0, -0.33, 0], glow: true, cut: 0 }),
    rod('steel', [0.03, 0.03, 0.03, 'y', 8], [0.2, 0.17, -0.44]), ram(0.2, -0.2, -0.46, 0.4, 0.04)),
  // A round window on the reactor. In flight the canopy sits on it.
  lathe('steel', [[0.09, 0.05], [0.15, 0.045], [0.17, 0], [0.09, 0]], 'y', [0, 0.18, -0.1], { sides: 18 }),
  lathe('plasma', [[0, 0.035], [0.07, 0.03], [0.1, 0.005], [0, 0]], 'y', [0, 0.18, -0.1], { glow: true, sides: 16 }),
  row(3, [0, 0, 0.055], box('night', [0.2, 0.02, 0.012], [0, 0.222, -0.1], { cut: 0 })),
  box('body', [0.16, 0.012, 0.16], [0, 0.206, 0.14], { cut: 0, decal: 'skyMon' }),
  box('night', [0.84, 0.3, 0.05], [0, -0.04, -0.52], { cut: 0.03 }),
];

const GLASS = [[-0.52, 0.2, 0.0, 0.07], [-0.3, 0.26, 0.0, 0.22], [0.05, 0.25, -0.01, 0.27], [0.45, 0.15, -0.05, 0.16],
  [0.82, 0.05, -0.12, -0.03], [0.98, 0.012, -0.19, -0.15]];
const facet = (w, low, high) => [[-w, low], [w, low], [w * 0.92, low + (high - low) * 0.45], [w * 0.34, high],
  [-w * 0.34, high], [-w * 0.92, low + (high - low) * 0.45]];

/** Canopy in the air, visor on the ground: one long beak of glass with a silver spine. */
const VISOR = [
  loft('glass', GLASS.map(([z, w, low, high]) => [z, facet(w, low, high)])),
  loft('body', GLASS.map(([z, w, , high]) => [z, slab(Math.max(0.012, w * 0.22), high - 0.02, high + 0.022)])),
  twin(tube('body', GLASS.map(([z, w, low]) => [w, low + 0.012, z]), 0.024, { sides: 5 }),
    tube('body', [[0.232, 0.13, 0.05], [0.09, 0.275, 0.05]], 0.016, { sides: 4 }),
    box('warn', [0.09, 0.012, 0.03], [0.15, 0.2, -0.28], { turn: [-0.5, 0, -0.75], cut: 0 }),
    rod('edge', [0.016, 0.016, 0.02, 'x', 6], [0.26, 0.02, -0.3])),
  loft('warn', [[0.72, slab(0.05, -0.075, 0.035)], [0.86, slab(0.036, -0.13, -0.05)],
    [1.02, slab(0.006, -0.215, -0.185)]]),
];

const CANARD = [
  vane([[0, 0.24], [0.42, -0.12], [0.44, -0.24], [0, -0.2]], [[0, 0.24], [0.42, -0.12], [0.44, -0.24]], 0.035, 'y'),
  plate('shade', [[0.03, 0.12], [0.22, -0.06], [0.22, -0.2], [0.03, -0.17]], [0.045, 0.004, 'y']),
  box('warn', [0.06, 0.05, 0.1], [0.4, 0, -0.19], { cut: 0.01, turn: [0, -0.5, 0] }),
  rod('steel', [0.045, 0.045, 0.4, 'z', 10]), band('sky', 0.045, 0.05, 'z', [0, 0, 0.12], 10),
];

/** The chin turret: a sensor ball that finds people, in a housing that reminds them of a beak. */
const MANDIBLE = [
  loft('body', [[-0.2, slab(0.17, -0.08, 0.02)], [0.12, slab(0.14, -0.09, 0.0)], [0.46, slab(0.03, -0.09, -0.05)]]),
  loft('night', [[-0.18, slab(0.14, 0.02, 0.035)], [0.36, slab(0.05, -0.04, -0.02)]]),
  twin(rod('steel', [0.05, 0.05, 0.04, 'x', 10], [0.18, -0.02, -0.14]),
    box('cord', [0.02, 0.05, 0.05], [0.165, -0.03, 0.0], { cut: 0 })),
  lathe('glass', [[0, 0.06], [0.045, 0.045], [0.06, 0], [0, -0.01]], 'y', [0, -0.08, 0.1],
    { turn: [Math.PI, 0, 0], sides: 12 }),
  lacing(0.12, -0.1, -0.086, 3),
];

export const NOSE_PARTS = [
  { name: 'nose', shape: NOSE, car: { p: [0, 0.76, 1.52] },
    bone: 'pelvis', bot: { p: [0, 0.02, 0.3], r: [UP - 0.16, 0, 0] }, delay: 0.1 },
  { name: 'breast', shape: BREAST, car: { p: [0, 0.76, 1.02] },
    bone: 'chest', bot: { p: [0, 0.1, 0.26], r: [UP - 0.06, 0, 0] }, delay: 0.04 },
  { name: 'visor', shape: VISOR, car: { p: [0, 0.95, 0.62] },
    bone: 'head', bot: { p: [0, 0.3, 0.2], r: [0.16, 0, 0] }, delay: 0.2 },
  { name: 'canard', mirror: true, shape: CANARD, car: { p: [0.36, 0.76, 1.62], r: [0, 0, 0.12] },
    bone: 'chest', bot: { p: [0.36, 0.5, 0.12], r: [-UP, 0, 0.55] }, delay: 0.14 },
  { name: 'mandible', shape: MANDIBLE, gapes: 0.4, car: { p: [0, 0.52, 1.5] },
    bone: 'head', bot: { p: [0, 0.03, 0.2], r: [0.2, 0, 0] }, delay: 0.18 },
];
