// One piece of everybody, small enough to wear.
import { box, lathe, orbit, plate, ring, rod, row, twin } from '../../parts/pieces.js';
import { HUES } from './palette.js';

import { mapTour } from '../../config/tour.js';

export const TROPHIES = {
  ...mapTour((row, id) => [
    ring(id, [0.29, 0.058, 'z', 14], [0, 0.3, 0]),
    orbit(Math.round(row.range / 3), 'z', box('brass', [0.08, 0.27, 0.12], [0, 0.2, 0])),
  ]),
  skyreaver: [ring('skyreaver', [0.36, 0.045, 'z', 16], [0, 0.3, 0]),
    ...twin(plate('steel', [[0, 0], [0.5, 0.5], [0.16, 0.05]], [0.1, 0.01, 'z'], [0, 0.2, 0]))],
  machwraith: [ring('machwraith', [0.33, 0.055, 'z', 20], [0, 0.3, 0]),
    orbit(8, 'z', box('steel', [0.07, 0.32, 0.06], [0, 0.16, 0], { turn: [0, 0.4, 0] })),
    rod('ember', [0.07, 0.15, 0.35, 'z', 10], [0, 0.3, 0])],
  // An exhaust stack that still has some fire in it.
  hellblock: [rod('flame', [0.17, 0.2, 0.9, 'y', 12], [0, 0.4, 0]), ring('steel', [0.19, 0.05, 'y', 14], [0, 0.84, 0]),
    ring('steel', [0.21, 0.05, 'y', 14], [0, 0.1, 0]), rod('lit', [0.05, 0.14, 0.4, 'y', 8], [0, 1.0, 0],
      { glow: true }),
    box('dark', [0.5, 0.12, 0.4], [0, -0.06, 0], { cut: 0.03 })],
  // A wheel with the teeth still on.
  sawtooth: [ring('tyre', [0.42, 0.15, 'x', 20]), rod('yellow', [0.24, 0.24, 0.16, 'x', 16], [0, 0, 0]),
    orbit(5, 'x', box('steel', [0.08, 0.36, 0.06], [0, 0.22, 0])), rod('dark', [0.07, 0.07, 0.3, 'x', 10], [0, 0, 0]),
    orbit(10, 'x', plate('steel', [[-0.08, 0.52], [0.02, 0.72], [0.1, 0.52]], [0.05, 0, 'x']))],
  // A carriage lamp. It has not gone out.
  pallbearer: [box('bone', [0.36, 0.08, 0.36], [0, 0, 0], { cut: 0.02 }), box('lit', [0.24, 0.42, 0.24], [0, 0.26, 0],
    { glow: true }), ...[-0.15, 0.15].flatMap((x) => [-0.15, 0.15].map((z) => rod('dark', [0.02, 0.02, 0.46, 'y', 6],
    [x, 0.26, z]))), lathe('bone', [[0.26, 0], [0.2, 0.14], [0.06, 0.3], [0.02, 0.42]], 'y', [0, 0.48, 0])],
  guttermaw: [rod('lime', [0.2, 0.26, 0.2, 'y', 14], [0, 0.2, 0]),
    rod('dark', [0.08, 0.08, 0.3, 'y', 10], [0, 0.36, 0]),
    orbit(16, 'y', rod('bristle', [0.02, 0.035, 0.42, 'y', 5], [0, 0.0, 0.34], { turn: [-0.7, 0, 0] }))],
  greasetrap: [lathe('bun', [[0.02, 0.34], [0.26, 0.28], [0.4, 0.12], [0.4, 0.02]], 'y', [0, 0.16, 0]),
    rod('meat', [0.42, 0.42, 0.12, 'y', 18], [0, 0.1, 0]), rod('cheese', [0.4, 0.44, 0.04, 'y', 4], [0, 0.18, 0]),
    rod('pink', [0.4, 0.34, 0.12, 'y', 18], [0, -0.03, 0]), rod('dark', [0.04, 0.04, 0.4, 'y', 8], [0, -0.24, 0])],
  // Somebody's stone, and it still says so.
  blacktop: [-0.18, 0.18].flatMap((x) => [rod('iron', [0.16, 0.16, 0.72, 'y', 10], [x, 0, 0]),
    ring('brass', [0.16, 0.035, 'y', 12], [x, 0.35, 0]), rod('dark', [0.13, 0.13, 0.04, 'y', 10], [x, 0.37, 0])]),
  warbringer: [rod('moss', [0.18, 0.18, 0.62, 'y', 12]), rod('brass', [0.03, 0.16, 0.4, 'y', 12], [0, 0.5, 0]),
    ring('yellow', [0.17, 0.04, 'y', 12], [0, -0.18, 0])],
  tombhaul: [plate('stone', [[-0.3, 0], [0.3, 0], [0.3, 0.5], [0.24, 0.66], [0.12, 0.76], [0, 0.8], [-0.12, 0.76],
    [-0.24, 0.66], [-0.3, 0.5]], [0.14, 0.03, 'z'], [0, -0.1, 0]), box('dark', [0.05, 0.3, 0.02], [0, 0.34, 0.08]),
    box('dark', [0.2, 0.05, 0.02], [0, 0.4, 0.08]), box('violet', [0.78, 0.12, 0.3], [0, -0.14, 0], { cut: 0.03 }),
    box('moss', [0.2, 0.05, 0.16], [-0.18, 0.0, 0.02], { cut: 0.02 })],
  // A crash helmet, and the fin that made it so fast.
  skidrift: [lathe('yellow', [[0, 0.34], [0.2, 0.28], [0.3, 0.1], [0.28, -0.14], [0.18, -0.22], [0, -0.22]], 'y'),
    box('dark', [0.44, 0.14, 0.2], [0, 0.04, 0.2], { cut: 0.03 }),
      box('scarletLit', [0.14, 0.03, 0.02], [0.09, 0.05, 0.31],
      { glow: true, turn: [0, 0, 0.3] }), box('scarletLit', [0.14, 0.03, 0.02], [-0.09, 0.05, 0.31], { glow: true }),
    plate('scarlet', [[0.2, 0.26], [-0.1, 0.5], [-0.52, 0.56], [-0.26, 0.2]], [0.06, 0.01, 'x'])],
  gallows: [lathe('blue', [[0.05, 0.3], [0.2, 0.2], [0.26, 0], [0.2, -0.2]], 'y'),
    rod('dark', [0.06, 0.06, 0.4, 'y', 8],
    [0, 0.4, 0])],
};

/** A metre of somebody, folded. Bands, dents, and whatever was on the outside last. */
export const scrapCube = (id) => [
  box(HUES[id], [1, 1, 1], [0, 0, 0], { cut: 0.07 }),
  ...row(3, [0, 0.31, 0], box('dark', [1.04, 0.05, 1.04], [0, 0, 0], { cut: 0 })),
  ...twin(box('steel', [0.06, 0.42, 0.5], [0.5, 0.12, 0.1], { turn: [0.3, 0, 0], cut: 0.02 }),
    box('dark', [0.06, 0.2, 0.7], [0.5, -0.24, -0.1], { turn: [-0.2, 0, 0], cut: 0.02 })),
  box('iron', [0.5, 0.36, 0.06], [-0.1, 0.16, 0.5], { turn: [0, 0, 0.2], cut: 0.02 }),
  ring('tyre', [0.2, 0.08, 'z', 14], [0.22, -0.22, 0.5]), rod('steel', [0.05, 0.05, 0.7, 'x', 8], [0.1, 0.52, 0.2]),
  ring('steel', [0.16, 0.05, 'y', 12], [-0.2, 0.5, -0.14]),
    box('lit', [0.16, 0.1, 0.05], [0.24, 0.3, 0.51], { glow: true }),
];
