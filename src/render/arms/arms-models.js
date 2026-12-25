// Every weapon as an object: the same model flies through the air and turns on its pickup stand. They point along +z.
import { box, lathe, orbit, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';

export const ARMS_COLORS = {
  iron: { hex: 0x4a4752, shine: 0.4, wear: 0.8 }, steel: { hex: 0xa3a0a8, shine: 0.7, wear: 0.5 },
  dark: { hex: 0x24202a, shine: 0.1, wear: 0.4 }, cream: { hex: 0xefe4c4, shine: 0, wear: 0.4 },
  homing: { hex: 0x3fa9d8, shine: 0.4, wear: 0.4 }, fire: { hex: 0xf07a22, shine: 0.4, wear: 0.4 },
  power: { hex: 0xe8b81f, shine: 0.5, wear: 0.4 }, ricochet: { hex: 0x8a63d0, shine: 0.5, wear: 0.3 },
  mine: { hex: 0x5a7a4c, shine: 0.3, wear: 0.6 }, napalm: { hex: 0xc4632a, shine: 0.3, wear: 0.8 },
  bolt: { hex: 0xd6f4ff, shine: 0, wear: 0 }, health: { hex: 0x9fd05a, shine: 0.2, wear: 0.3 },
  lit: { hex: 0xffe9a8, shine: 0, wear: 0 }, live: { hex: 0x7dffb0, shine: 0, wear: 0 },
};

const fins = (color, at, long, high) => orbit(4, 'z', plate(color, [[0.1, at], [0.1 + high, at - long * 0.25],
  [0.1 + high, at - long], [0.1, at - long * 0.8]], [0.03, 0.006, 'x']));

/** A rocket: nose, body with bands, fins and a burning tail. */
const rocket = (color, radius, long, nose) => [
  lathe(color, [[0, long / 2 + nose], [radius * 0.5, long / 2 + nose * 0.55], [radius, long / 2], [0, long / 2]], 'z',
    [0, 0, 0], { sides: 16 }),
  rod('cream', [radius, radius, long, 'z', 16], [0, 0, 0]),
  row(2, [0, 0, long * 0.56], rod(color, [radius * 1.05, radius * 1.05, long * 0.12, 'z', 16], [0, 0, 0])),
  ring('dark', [radius * 1.02, radius * 0.1, 'z', 16], [0, 0, long * 0.34]),
  orbit(6, 'z', rod('steel', [0.02, 0.02, 0.03, 'y', 6], [0, radius * 1.05, long * 0.2])),
  lathe('iron', [[0, 0.1], [radius * 0.7, 0.1], [radius * 0.95, -0.14], [0, -0.1]], 'z', [0, 0, -long / 2 - 0.06],
    { sides: 14 }),
  rod('lit', [radius * 0.6, radius * 0.6, 0.05, 'z', 12], [0, 0, -long / 2 - 0.17], { glow: true }),
];

export const ARMS_MODELS = {
  homing: [rocket('homing', 0.17, 0.95, 0.3), fins('homing', -0.12, 0.42, 0.3),
    rod('lit', [0.08, 0.08, 0.06, 'z', 10], [0, 0, 0.78], { glow: true })],
  fire: [rocket('fire', 0.22, 1.15, 0.42), fins('fire', -0.2, 0.5, 0.36),
    // Teeth painted round the nose.
    orbit(9, 'z', plate('cream', [[0.2, 0.62], [0.24, 0.46], [0.16, 0.46]], [0.05, 0.004, 'x']))],
  power: [rocket('power', 0.36, 1.6, 0.6), fins('dark', -0.3, 0.75, 0.5),
    row(3, [0, 0, 0.26], ring('dark', [0.365, 0.045, 'z', 18], [0, 0, 0])),
    orbit(4, 'z', rod('iron', [0.05, 0.05, 1.1, 'z', 8], [0.4, 0, 0], { turn: [0, 0, 0.4] }))],
  ricochet: [lathe('ricochet', [[0, 0.46], [0.24, 0.4], [0.41, 0.2], [0.46, 0], [0.41, -0.2], [0.24, -0.4], [0, -0.46]],
    'y', [0, 0, 0], { sides: 18 }),
  ring('dark', [0.46, 0.055, 'y', 20], [0, 0, 0]), ring('dark', [0.46, 0.055, 'x', 20], [0, 0, 0]),
  orbit(6, 'y', lathe('steel', [[0, 0.1], [0.07, 0.04], [0.09, 0], [0, 0]], 'x', [0.46, 0, 0], { sides: 8 })),
  rod('lit', [0.12, 0.12, 0.1, 'y', 10], [0, 0.45, 0], { glow: true })],
  mine: [lathe('mine', [[0, 0.24], [0.32, 0.22], [0.52, 0.08], [0.56, -0.04], [0.46, -0.14], [0, -0.14]],
    'y', [0, 0, 0],
    { sides: 18 }),
  ring('dark', [0.54, 0.05, 'y', 20], [0, 0.01, 0]),
  orbit(6, 'y', rod('steel', [0.05, 0.07, 0.22, 'x', 8], [0.6, 0.02, 0], { turn: [0, 0, 0.3] })),
  orbit(3, 'y', tube('iron', [[0.4, -0.1, 0], [0.7, 0.05, 0], [0.86, -0.24, 0]], 0.04, { sides: 6 }), 0.5),
  lathe('dark', [[0, 0.12], [0.16, 0.1], [0.18, 0], [0, 0]], 'y', [0, 0.22, 0], { sides: 12 }),
  rod('live', [0.1, 0.12, 0.1, 'y', 12], [0, 0.36, 0], { glow: true })],
  napalm: [rod('napalm', [0.3, 0.3, 0.86, 'y', 18], [0, 0, 0]),
    row(3, [0, 0.36, 0], ring('dark', [0.3, 0.035, 'y', 18], [0, 0, 0])),
    lathe('steel', [[0, 0.16], [0.08, 0.16], [0.1, 0.06], [0.24, 0], [0, 0]], 'y', [0, 0.43, 0], { sides: 12 }),
    twin(box('cream', [0.26, 0.3, 0.02], [0.0, 0, 0.3])),
    plate('fire', [[-0.09, -0.1], [0, 0.13], [0.09, -0.1], [0, -0.03]], [0.02, 0.004, 'z'], [0, 0, 0.315]),
    tube('iron', [[0.1, 0.5, 0], [0.4, 0.62, 0], [0.42, 0.2, 0], [0.3, 0.1, 0]], 0.035, { sides: 6 })],
  lightning: [plate('bolt', [[0.12, 0.72], [-0.3, 0.02], [-0.03, 0.02], [-0.16, -0.72], [0.32, 0.12], [0.04, 0.12],
    [0.34, 0.72]], [0.16, 0.02, 'z'], [0, 0, 0], { glow: true }),
  twin(lathe('homing', [[0, 0.12], [0.14, 0.12], [0.18, 0], [0, 0]], 'x', [0.42, 0, 0], { sides: 12 }),
    row(3, [0.1, 0, 0], ring('steel', [0.14, 0.03, 'x', 12], [0.5, 0, 0])))],
  health: [rod('cream', [0.62, 0.62, 0.24, 'z', 24], [0, 0, 0]), ring('iron', [0.62, 0.07, 'z', 24], [0, 0, 0]),
    ...[-0.13, 0.13].map((z) => [box('health', [0.86, 0.26, 0.06], [0, 0, z]),
      box('health', [0.26, 0.86, 0.06], [0, 0, z])]),
    orbit(8, 'z', rod('steel', [0.04, 0.04, 0.3, 'z', 6], [0.62, 0, 0], { turn: [0, 0, 0.3] }))],
};
