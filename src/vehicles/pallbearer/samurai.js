// The blade above the windscreen follows the skull. Funeral rails unfold into tiered shrouds.
import { arc, box, plate, rod, row, twin } from '../../parts/pieces.js';

const MOON = [
  plate('brass', [...arc(0, 0.57, 0.58, 193, 347, 18), ...arc(0, 0.76, 0.65, 330, 210, 16)], [0.074, 0.014, 'z']),
];

const SEAL = [
  rod('black', [0.127, 0.12, 0.12, 'z', 8], [0, 0.014, 0]),
  rod('brass', [0.087, 0.09, 0.042, 'z', 8], [0, 0.014, 0.065]),
  plate('ghost', [[0, 0.077], [0.026, 0], [0, -0.062], [-0.026, 0]], [0.012, 0, 'z'], [0, 0.012, 0.09],
    { glow: true }),
];

const VEIL = [
  plate('black', [[-0.184, 0.085], [0, -0.014], [0.184, 0.085], [0.142, -0.141], [0, -0.26], [-0.142, -0.141]],
    [0.047, 0.006, 'z']),
  twin(box('shade', [0.052, 0.28, 0.055], [0.162, -0.039, 0.01], { turn: [0, 0, -0.25] }),
    box('brass', [0.18, 0.021, 0.015], [0.08, -0.068, 0.03], { turn: [0, 0, 0.55] })),
  row(5, [0.04, 0, 0], box('chrome', [0.018, 0.11, 0.014], [0, -0.126, 0.028])),
  plate('body', [[-0.05, 0.03], [0, 0.13], [0.05, 0.03], [0, -0.15]], [0.06, 0.005, 'z'], [0, -0.01, 0.045]),
];

const shroud = (i) => {
  const y = 0.09 - 0.205 * i;
  const z = 0.08 - 0.05 * i;
  return [
    plate(i === 0 ? 'body' : 'grape', [[-0.31, 0.11], [0.26, 0.1], [0.39, -0.34], [0.12, -0.18], [-0.28, -0.11]],
      [0.071, 0.009, 'z'], [0, y, z]),
    box('brass', [0.55, 0.026, 0.025], [0.002, y - 0.082, z + 0.036], { turn: [0, 0, -0.19] }),
    row(3, [0.127, -0.024, 0], rod('chrome', [0.019, 0.03, 0.023, 'z', 6], [-0.035, y, z + 0.04])),
  ];
};

const CROWN = {
  car: { p: [0, 1.73, 1.07], r: [-0.42, 0, 0] },
  bone: 'head', bot: { p: [0, 0.66, 0.49], r: [-0.19, 0, 0] },
};
const SHOULDER = {
  mirror: true, car: { p: [0.66, 1.77, -1.52], r: [0, 1.57, 1.57] },
  bone: 'upperArm', bot: { p: [0.13, -0.09, 0.306], r: [-0.42, 0.44, 0.12] },
};

export const ARMOR = [
  { ...CROWN, name: 'moonBlade', shape: MOON, delay: 0.18 },
  { ...CROWN, name: 'moonSeal', shape: SEAL, delay: 0.24 },
  { name: 'grilleVeil', shape: VEIL, car: { p: [0, 1.15, 2.37] },
    bone: 'head', bot: { p: [0, 0.17, 0.41] }, delay: 0.21 },
  { ...SHOULDER, name: 'mourningRail', shape: shroud(0), delay: 0.17 },
  { ...SHOULDER, name: 'railShroud', shape: [...shroud(1), ...shroud(2)], delay: 0.1 },
  { name: 'sillDrape', mirror: true, shape: [
    row(4, [0, -0.144, -0.043], box('plum', [0.37, 0.182, 0.064], [0, 0, 0], { taper: [0.92, 1, 0] })),
    row(4, [0, -0.144, -0.043], box('brass', [0.37, 0.023, 0.017], [0, -0.058, 0.035])),
    twin(row(4, [0, -0.144, -0.043], box('shade', [0.026, 0.092, 0.015], [0.117, 0.017, 0.035]))),
    plate('grape', [[-0.175, 0], [0.175, 0], [0, -0.26]], [0.055, 0, 'z'], [0, -0.478, -0.163]),
  ], car: { p: [0.87, 0.85, -0.14], r: [0, 1.57, -1.57] },
    bone: 'pelvis', bot: { p: [0.225, -0.23, 0.45], r: [-0.32, 0.1, 0.06] }, delay: 0.12 },
];
