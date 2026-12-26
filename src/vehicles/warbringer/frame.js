// What is under the armour: a neck, a face, a helmet with a brim like a shovel, and limbs built by the same people who
// build bridges. Limb parts are modelled lying down: +Z runs away from the body and +Y faces the front.
import { dome } from '../../parts/curves.js';
import { band, coils, limb } from '../../parts/fittings.js';
import { fist, ram } from '../../parts/mechanics.js';
import { box, lathe, loft, orbit, plate, rod, row, scaled, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

const NECK = [
  rod('black', [0.16, 0.2, 0.3, 'y', 14]), coils('rubber', 0.2, -0.13, 0.13, 4, 0.03, 'y'),
  twin(rod('chrome', [0.028, 0.028, 0.3, 'y', 8], [0.22, 0, 0.06])),
];

/** One tier of the neck guard: a wide ring with the front quarter left open, as [radius, y] pairs. */
const tier = (color, inner, outer, y, drop) => Array.from({ length: 9 }, (_, i) => {
  const a = ((62 + i * 29.5) * Math.PI) / 180;
  const r = (inner + outer) / 2;
  return box(color, [0.3 * (outer / 0.6), 0.045, outer - inner + 0.05], [Math.sin(a) * r, y - drop / 2,
    Math.cos(a) * r],
    { turn: [Math.atan2(drop, outer - inner), a, 0], cut: 0.012 });
});

const KABUTO = [
  // The bowl, ribbed, with a rim like a drain cover.
  loft('body', [[-0.42, 0.14, 0.12], [-0.34, 0.3, 0.22], [-0.12, 0.4, 0.33], [0.12, 0.39, 0.33], [0.3, 0.3, 0.23],
    [0.4, 0.16, 0.12]].map(([z, w, h]) => {
    const right = dome(w, 0, h, 6, 0.8);
    return [z, [...right, ...right.slice(0, -1).reverse().map(([x, y]) => [-x, y])]];
  })),
  ...[-0.24, 0, 0.24].map((x) => box('shade', [0.045, 0.05, 0.6], [x, 0.31 - Math.abs(x) * 0.4, 0], { cut: 0.015 })),
  lathe('gold', [[0, 0.07], [0.05, 0.06], [0.09, 0.02], [0.1, 0], [0, 0]], 'y', [0, 0.33, 0], { sides: 14 }),
  tier('shade', 0.36, 0.52, 0.02, 0.06), tier('body', 0.42, 0.62, -0.05, 0.1), tier('shade', 0.46, 0.7, -0.14, 0.14),
  // A peak over the eyes, bent down by regulation.
  plate('black', [[-0.38, 0.0], [-0.3, 0.2], [0, 0.27], [0.3, 0.2], [0.38, 0.0]], [0.045, 0.012, 'y'], [0, 0.02, 0.26],
    { turn: [0.24, 0, 0] }),
  box('hazard', [0.5, 0.03, 0.03], [0, -0.02, 0.47], { cut: 0 }),
  // Crest: two tail fins off something that did not go off, either side of a sight.
  twin(plate('gold', [[0.05, 0.0], [0.13, 0.0], [0.5, 0.3], [0.54, 0.46], [0.4, 0.38], [0.24, 0.2]], [0.035, 0.008,
    'z'],
    [0, 0.12, 0.34], { turn: [-0.2, 0, 0] }), rod('steel', [0.022, 0.022, 0.05, 'z', 6], [0.12, 0.16, 0.36])),
  rod('black', [0.075, 0.075, 0.12, 'z', 14], [0, 0.19, 0.35]),
  lathe('ember', [[0, 0.015], [0.035, 0.01], [0.05, 0], [0, 0]], 'z', [0, 0.19, 0.41], { glow: true, sides: 12 }),
];

/** The mask: a ventilator grille with a moustache made of wire brush. It has one expression. */
const MASK = [
  box('black', [0.44, 0.34, 0.4], [0, 0.0, 0], { cut: 0.05 }), box('seam', [0.4, 0.1, 0.03], [0, 0.08, 0.2],
    { cut: 0 }),
  loft('rusty', [[0.16, [[-0.2, -0.2], [0.2, -0.2], [0.22, 0.02], [-0.22, 0.02]]],
    [0.27, [[-0.13, -0.2], [0.13, -0.2], [0.17, 0.0], [-0.17, 0.0]]]]),
  row(4, [0, 0.034, 0], box('seam', [0.2, 0.013, 0.02], [0, -0.13, 0.268], { cut: 0 })),
  twin(...Array.from({ length: 4 }, (_, i) => box('steel', [0.12 - i * 0.012, 0.014, 0.02], [0.1 + i * 0.012,
    -0.035 - i * 0.016, 0.275], { turn: [0, 0.2, -0.25 - i * 0.12], cut: 0 })),
  rod('iron', [0.06, 0.06, 0.05, 'x', 12], [0.22, -0.05, 0.08]),
  tubeAt(0.2)),
  box('gold', [0.07, 0.1, 0.03], [0, -0.01, 0.28], { taper: [0.5, 1, 0], cut: 0.01 }),
];

/** A breathing hose from the jaw round to the back. */
function tubeAt(x) {
  return { kind: 'tube', color: 'rubber', at: [0, 0, 0], radius: 0.03, sides: 6,
    points: [[x * 0.5, -0.17, 0.22], [x, -0.2, 0.08], [x, -0.16, -0.14]] };
}

const EYES = [
  twin(box('ember', [0.13, 0.036, 0.02], [0.095, 0, 0], { glow: true, turn: [0, 0, 0.12], cut: 0 })),
];

const UPPER_ARM = [
  limb(0.9, 0.3, 0.32, { core: 'iron', ribs: 4 }), box('shade', [0.28, 0.06, 0.5], [0, 0.2, 0], { cut: 0.02 }),
  lathe('steel', [[0, 0.12], [0.16, 0.12], [0.22, 0.06], [0.22, -0.06], [0, -0.06]], 'x', [0.16, 0, -0.42],
    { sides: 16 }),
];

const FORE_ARM = [
  limb(0.96, 0.32, 0.36, { core: 'iron', ribs: 5 }),
  // The gauntlet: three hoops and a plate. The other one did not need any.
  box('body', [0.09, 0.36, 0.7], [0.22, 0, 0.04], { cut: 0.025, taper: [1, 0.92, 0] }),
  row(3, [0, 0, 0.2], box('shade', [0.12, 0.4, 0.06], [0.22, 0, 0.04], { cut: 0.015 })),
  band('gold', 0.22, 0.05, 'z', [0, 0, 0.42], 14),
];

const ELBOW = [
  limb(0.6, 0.26, 0.3, { core: 'iron', ribs: 3 }), rod('gold', [0.09, 0.09, 0.4, 'x', 8], [0, 0, -0.28]),
];

const THIGH = [
  limb(0.86, 0.38, 0.4, { core: 'iron', ribs: 4 }), twin(ram(0.25, 0.1, -0.36, 0.38, 0.06)),
  box('drab', [0.4, 0.05, 0.5], [0, 0.23, -0.02], { cut: 0.02 }),
];

const CALF = [
  limb(0.86, 0.34, 0.38, { core: 'iron', ribs: 4 }), ram(0, -0.28, -0.32, 0.34, 0.09),
  box('shade', [0.36, 0.09, 0.62], [0, 0.23, 0.08], { cut: 0.03, taper: [0.8, 0.94, 0] }),
  row(3, [0, 0, 0.14], box('gold', [0.22, 0.014, 0.03], [0, 0.28, 0.1], { cut: 0 })),
  // The bracket the shin track hangs from.
  rod('iron', [0.1, 0.12, 0.24, 'x', 14], [0.22, 0, 0.1]),
];

/** What the foot track is bolted to. If the track has gone, this is all there is. */
const ANKLE = [
  box('black', [0.42, 0.2, 0.5], [0, 0, 0], { cut: 0.05, taper: [0.8, 0.7, 0] }),
  rod('iron', [0.13, 0.13, 0.5, 'x', 16], [0, 0.06, 0]), twin(rod('gold', [0.06, 0.06, 0.04, 'x', 8], [0.26, 0.06, 0]),
    ram(0.14, 0.1, -0.1, 0.36, 0.04)),
];

export const FRAME_PARTS = [
  { name: 'neck', turret: true, shape: NECK, car: { p: [0, 1.3, -0.1] },
    bone: 'chest', bot: { p: [0, 0.42, 0.14], r: [0.2, 0, 0] }, delay: 0.1 },
  { name: 'mask', turret: true, shape: MASK, car: { p: [0, 1.36, 0.02] },
    bone: 'head', bot: { p: [0, 0.1, 0.06] }, delay: 0.12 },
  { name: 'eyes', turret: true, shape: EYES, car: { p: [0, 1.52, 0.32] },
    bone: 'head', bot: { p: [0, 0.185, 0.285] }, delay: 0.12 },
  { name: 'kabuto', turret: true, shape: KABUTO, car: { p: [0, 1.58, -0.04] },
    bone: 'head', bot: { p: [0, 0.28, 0.02] }, delay: 0.14 },
  { name: 'upperArmCore', mirror: true, shape: UPPER_ARM, car: { p: [0.34, 0.68, 0.6] },
    bone: 'upperArm', bot: { p: [0, -0.46, 0], r: [UP, 0, 0] }, delay: 0.06 },
  { name: 'foreArmCore', shape: FORE_ARM, car: { p: [0.28, 0.66, -1.28] },
    bone: 'foreArmL', bot: { p: [0, -0.48, 0], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'gunElbow', shape: ELBOW, car: { p: [-0.28, 0.66, -1.28] },
    bone: 'foreArmR', bot: { p: [0, -0.2, 0], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'fist', turret: true, shape: scaled(1.12, fist('shade')), car: { p: [0, 1.28, -0.5] },
    bone: 'handL', bot: { p: [0, -0.2, 0] }, delay: 0.14 },
  { name: 'thighCore', mirror: true, shape: THIGH, car: { p: [0.3, 0.6, -0.36] },
    bone: 'thigh', bot: { p: [0, -0.44, 0], r: [UP, 0, 0] }, delay: 0.12 },
  { name: 'calfCore', mirror: true, shape: CALF, car: { p: [0.34, 0.62, -1.3] },
    bone: 'calf', bot: { p: [0, -0.44, 0], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'ankle', mirror: true, shape: ANKLE, car: { p: [0.38, 0.52, 0.94] },
    bone: 'foot', bot: { p: [0, -0.02, 0] }, delay: 0.2 },
];
