// Railreaper. A pinstriped three-section road train, powered nose to bogie rollers.
import { RIG } from '../../config/rigs/railreaper.js';
import { box, loft, plate, ring, rod, row, twin } from '../../parts/pieces.js';
import { frame, jets, machine, metal, pair, part, Q } from '../road/frame.js';
import { bogies, modules, staff, struts } from './modules.js';

const colors = {
  body: metal(0x55555e), shade: metal(0x292934), trim: metal(0xffebc9, 0.45, 0.35),
  stripe: metal(0xcb2736), signal: { hex: 0xff4234 },
};

const slope = (width, high) => [[-width, -0.39], [width, -0.39], [width, high - 0.11],
  [width * 0.75, high], [-width * 0.75, high], [-width, high - 0.11]];
const nose = [
  part('nose', [
    loft('trim', [[-0.615, slope(0.79, 0.734)], [-0.056, slope(0.728, 0.393)], [0.603, slope(0.536, -0.166)]]),
    twin(box('stripe', [0.067, 0.141, 0.64], [0.758, -0.21, -0.32], { turn: [0, -0.105, 0] }),
      box('stripe', [0.062, 0.141, 0.664], [0.634, -0.21, 0.289], { turn: [0, -0.291, 0] }),
      box('lamp', [0.259, 0.077, 0.067], [0.354, -0.275, 0.612], { glow: true })),
    twin(box('steel', [0.18, 0.04, 0.186], [0.481, 0.242, 0.137], { turn: [0.71, 0, 0] }),
      box('lamp', [0.145, 0.061, 0.131], [0.481, 0.246, 0.14], { turn: [0.71, 0, 0], glow: true })),
    row(5, [0.065, 0, 0], box('seam', [0.046, 0.091, 0.036], [0, -0.283, 0.602])),
    ring('stripe', [0.196, 0.026, 'y', 20], [0, 0.082, 0.348], { turn: [0.712, 0, 0] }),
    box('stripe', [0.414, 0.042, 0.071], [0, 0.079, 0.343], { turn: [0.712, 0, 0] }),
  ], [0, 0.779, 2.768], 'chest', [0, -0.104, 0.349], { bot: [0.598, 0, 0], delay: 0.047 }),
  pair('windshield', [
    box('glass', [0.451, 0.078, 0.697], [0, 0, 0], { cut: 0.027 }),
    box('steel', [0.033, 0.063, 0.692], [0.223, 0.03, 0]),
  ], [0.244, 1.378, 2.43], 'chest', [0.418, 0.47, -0.45], { car: [0.55, 0, 0], bot: [-Q, 0, 0] }),
  pair('skateDeck', [
    box('shade', [0.638, 0.234, 1.265], [0, 0, 0], { cut: 0.04, taper: [0.95, 0.775, -0.117] }),
    box('trim', [0.517, 0.099, 0.97], [0, 0.105, -0.086], { cut: 0.04 }),
    box('stripe', [0.27, 0.042, 0.49], [0, 0.147, 0.117]),
  ], [0.326, 0.287, 2.796], 'foot', [0.016, 0.107, 0.104]),
  pair('fins', [
    plate('trim', [[0.015, 0], [0.193, 0.064], [0.408, 0.436], [0.573, 0.506], [0.324, 0.821]],
      [0.073, 0.014, 'z']),
    plate('stripe', [[0.109, 0.022], [0.187, 0.072], [0.411, 0.427], [0.567, 0.499],
      [0.485, 0.563], [0.35, 0.473]], [0.086, 0, 'z']),
  ], [0.161, 1.55, -2.96], 'head', [0, 0.369, 0.294], { car: [Q, 0, 0] }),
  part('redSignal', [
    rod('trim', [0.139, 0.14, 0.09, 'z', 12]),
    rod('stripe', [0.103, 0.11, 0.098, 'z', 12]),
    rod('signal', [0.071, 0.089, 0.117, 'z', 12], [0, 0, 0], { glow: true }),
  ], [0, 1.566, 2.047], 'head', [0, 0.44, 0.353]),
  jets(0.129, [0.429, 0.428, -3.404], 'foot', [0.022, 0.125, -0.48],
    { p: [0.044, 0.185, -0.68], r: [0.101, Math.PI, 0] }),
  pair('rearDoor', [
    box('body', [0.67, 0.85, 0.164], [0, 0, 0], { cut: 0.067 }),
    row(5, [0, 0.12, 0], box('shade', [0.394, 0.082, 0.064], [-0.078, 0, -0.085])),
    box('signal', [0.089, 0.603, 0.082], [0.215, 0, -0.09], { glow: true }),
  ], [0.351, 0.906, -3.375], 'foreArm', [0.116, -0.59, 0], { bot: [0, -2.43, 0] }),
];

export const MODEL = machine(colors, frame(RIG, 0.613, 0.97, [1.37, -0.567, 2.53, -2.92]),
  modules, bogies, staff, struts, nose);
