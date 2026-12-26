// The work lamp gantry and its little plumb bob swing over the head. The big hook has its own arm.
import { chain } from '../../parts/fittings.js';
import { box, plate, ring, rod, row, scaled, twin } from '../../parts/pieces.js';

const GIBBET = [
  plate('stripe', [[-0.1, -0.06], [0.1, -0.06], [0.08, 0.39], [0.54, 0.44], [0.61, 0.58], [-0.09, 0.54]],
    [0.114, 0.014, 'z']),
  box('yellow', [0.075, 0.48, 0.04], [0, 0.23, 0.052]),
  box('hazard', [0.66, 0.085, 0.04], [0.213, 0.483, 0.052], { turn: [0, 0, 0.04] }),
  rod('steel', [0.064, 0.07, 0.074, 'z', 6], [0, 0.452, 0.079]),
  ring('chrome', [0.064, 0.022, 'z', 10], [0.445, 0.408, 0]),
];
const BOB = [
  chain(4, 0.445, 0.342, 0, 'chrome'),
  rod('yellow', [0.067, 0.086, 0.102, 'y', 6], [0.445, 0.084, 0]),
  rod('iron', [0.086, 0.007, 0.125, 'y', 6], [0.445, -0.027, 0]),
];

const YOKE = [
  twin(plate('stripe', [[0.008, -0.12], [0.24, 0.112], [0.303, 0.029], [0.15, -0.19], [0, -0.26]],
    [0.078, 0.006, 'z']),
    box('yellow', [0.091, 0.22, 0.04], [0.19, -0.014, 0.04], { turn: [0, 0, -0.74] }),
    rod('chrome', [0.034, 0.042, 0.05, 'z', 6], [0.186, -0.039, 0.056])),
  ring('steel', [0.082, 0.021, 'z', 12], [0, -0.21, 0.035]),
];

const DECK = [
  row(3, [0, -0.183, -0.06], box('shade', [0.67, 0.232, 0.106], [0, 0, 0], { taper: [0.85, 1, 0], cut: 0.022 })),
  row(3, [0, -0.183, -0.06], box('hazard', [0.64, 0.062, 0.025], [0, -0.055, 0.052])),
  twin(row(3, [0, -0.183, -0.06], rod('steel', [0.029, 0.042, 0.048, 'z', 6], [0.226, 0.039, 0.06]))),
];

const GANTRY = {
  car: { p: [0, 2.07, 0.46] }, bone: 'head', bot: { p: [-0.08, 0.443, 0.346], r: [0.18, 0, 0] },
};
const RACK = {
  car: { p: [-1.109, 1.203, -1.65], r: [0, -1.57, 0] },
  bone: 'upperArmR', bot: { p: [-0.346, 0.48, 0.703], r: [-0.15, -0.55, -0.04] },
};
const links = (i) => scaled(1.55, chain(7 - Math.abs(i), 0.096 * i, -0.036, 0.038, 'chrome'));

export const ARMOR = [
  { ...GANTRY, name: 'lampGantry', shape: GIBBET, delay: 0.16 },
  { ...GANTRY, name: 'plumbBob', shape: BOB, delay: 0.22 },
  { name: 'towYoke', shape: YOKE, car: { p: [0, 1.09, 2.64] },
    bone: 'head', bot: { p: [0, 0.135, 0.34] }, delay: 0.24 },
  { ...RACK, name: 'chainRack', delay: 0.03, shape: [
    box('stripe', [0.79, 0.12, 0.16], [0, 0, 0], { cut: 0.025 }),
    links(0),
    twin(rod('yellow', [0.059, 0.06, 0.07, 'z', 6], [0.309, 0, 0.086])),
  ] },
  { ...RACK, name: 'outerChains', shape: [links(-1), links(-2)], delay: 0.06 },
  { ...RACK, name: 'innerChains', shape: [links(1), links(2)], delay: 0.09 },
  { name: 'bedBoard', mirror: true, shape: DECK, car: { p: [0.92, 1.49, -2.08], r: [0, 1.57, 0] },
    bone: 'upperArm', bot: { p: [0.51, 0.337, 0.544], r: [-0.9, 1.03, 0.1] }, delay: 0.09 },
  { name: 'toolLatch', mirror: true, shape: scaled(0.93, DECK),
    car: { p: [1.106, 0.902, -0.572], r: [0, 1.57, 0] },
    bone: 'pelvis', bot: { p: [0.359, -0.129, 0.604], r: [-0.51, 0.16, 0.04] }, delay: 0.14 },
];
