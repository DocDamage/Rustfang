// The four service machines share a hydraulic undercarriage. Frame members unfold into limb cores.
import { assemble } from '../../parts/assemble.js';
import { thrifty } from '../../parts/fittings.js';
import { fist, strut } from '../../parts/mechanics.js';
import { METALS } from '../../parts/metals.js';
import { box, lathe, orbit, ring, rod, row, scaled, twin } from '../../parts/pieces.js';

export const UP = Math.PI / 2;
export const bolt = (name, shape, car, bone, bot, extra = {}) => ({
  name, shape, car: { p: car.slice(0, 3), r: car.length > 3 ? car.slice(3) : undefined },
  bone, bot: { p: bot.slice(0, 3), r: bot.length > 3 ? bot.slice(3) : undefined }, delay: 0.12, ...extra,
});
export const pair = (...args) => ({ ...bolt(...args), mirror: true });

export function finish(colors, ...lists) {
  const [body, shade, trim, eye] = colors;
  return {
    colors: {
      ...METALS,
      body: { hex: body, shine: 0.43, wear: 0.66, skin: 'scuffs' },
      shade: { hex: shade, shine: 0.32, wear: 0.72, skin: 'works' },
      trim: { hex: trim, shine: 0.68, wear: 0.45, skin: 'machined' },
      black: METALS.rubber, gold: { hex: 0xeab358 }, hazard: { hex: 0xffaf15 }, rusty: METALS.copper,
      eye: { hex: eye }, stop: { hex: 0xe22715 },
    },
    parts: assemble(lists).map(thrifty),
    decals: {},
  };
}

const feet = [
  box('seam', [0.6, 0.16, 1], [0, -0.12, 0.11], { cut: 0.04 }),
  box('body', [0.6, 0.29, 0.72], [0, 0.04, 0.09], { cut: 0.06, taper: [0.87, 0.71, -0.09] }),
  box('iron', [0.62, 0.22, 0.29], [0, 0.01, 0.49], { cut: 0.04, taper: [0.76, 0.8, -0.05] }),
  row(3, [0.17, 0, 0], box('steel', [0.06, 0.19, 0.08], [0, 0, 0.6], { turn: [-0.4, 0, 0] })),
  twin(rod('trim', [0.12, 0.12, 0.07, 'x', 8], [0.29, 0.04, -0.17])),
];

export function chassis(rig, height, slim = false, tracks = false) {
  const { upper, fore } = rig.arms.L;
  const { thigh, calf } = rig;
  const width = slim ? 0.23 : 0.31;
  function bar(bone, len, x, z, k, delay) {
    const w = width * k;
    const armor = [
      box('shade', [w * 1.23, w * 0.45, len * 0.73], [0, w * 0.54, 0], { cut: 0.055 }),
      box('body', [w, w * 0.38, len * 0.58], [0, w * 0.72, 0], { cut: 0.045, taper: [0.66, 1, 0.03] }),
      box('trim', [w * 0.8, 0.02, 0.058], [0, w * 0.91, -len * 0.15]),
    ];
    return pair(bone + 'Rail', [strut(len, w, w), armor], [x, height, z], bone, [0, -len / 2, 0, UP, 0, 0], { delay });
  }
  return [
    bar('thigh', thigh, 0.3, -0.54, 1.14, 0.19), bar('calf', calf, 0.3, -1.58, 1.16, 0.22),
    bar('upperArm', upper, 0.31, 0.58, 0.94, 0.06), bar('foreArm', fore, 0.31, 1.54, 1, 0.09),
    pair('hand', scaled(slim ? 0.82 : 1, fist('shade')), [0.32, height + 0.35, 1.53], 'hand', [0, -0.11, 0]),
    ...tracks ? [] : [pair('boot', feet, [0.31, height + 0.36, -1.58, 0, Math.PI, 0],
      'foot', [0, 0.2 - rig.ankle, 0], { delay: 0.25 })],
    bolt('gearbox', [
      box('dark', [1.15, 0.51, 0.69], [0, 0, 0], { cut: 0.11 }),
      box('body', [0.48, 0.34, 0.19], [0, 0.1, 0.35], { cut: 0.04 }),
      box('trim', [0.26, 0.26, 0.08], [0, 0.1, 0.46], { cut: 0.016, turn: [0, 0, 0.785] }),
      twin(rod('iron', [0.23, 0.23, 0.27, 'x', 12], [0.49, 0, 0])),
    ], [0, height + 0.34, -0.6], 'pelvis', [0, 0, 0]),
    bolt('motor', [
      box('shade', [0.91, 0.7, 0.78], [0, 0, 0], { cut: 0.09 }),
      row(4, [0, 0.18, 0], rod('body', [0.5, 0.46, 0.14, 'y', 10])),
      twin(rod('chrome', [0.075, 0.075, 0.84, 'y', 10], [0.46, -0.05, 0.21])),
    ], [0, height + 0.42, 0.3], 'chest', [0, -0.61, -0.03], { delay: 0.03 }),
    bolt('cabFrame', [
      box('dark', [1.34, 0.91, 0.71], [0, 0, 0], { cut: 0.13 }),
      rod('steel', [0.24, 0.31, 0.52, 'y', 12], [0, 0.55, 0]),
      rod('iron', [0.24, 0.24, rig.arms.L.shoulder[0] * 2, 'x', 12], [0, 0.31, 0]),
      twin(rod('trim', [0.25, 0.25, 0.07, 'x', 12], [0.72, 0.31, 0])),
    ], [0, height + 0.76, -0.67], 'chest', [0, 0.08, 0], { delay: 0.05 }),
  ];
}

export function axle(name, radius, width, carX, carZ, bone, home, front = false, lugged = false) {
  const h = width / 2;
  const rim = radius * 0.58;
  const treads = lugged ? 19 : 26;
  const shape = [
    lathe('rubber', [[0, -h], [radius * 0.8, -h], [radius * 0.96, -h * 0.78],
      [radius * 0.96, h * 0.78], [radius * 0.8, h], [rim, h], [rim, 0], [0, 0]], 'x', [0, 0, 0], { sides: treads }),
    orbit(treads, 'x', box('seam', [width * 0.92, radius * 0.13, radius * (lugged ? 0.21 : 0.16)],
      [0, radius * 0.94, 0], { turn: [0, 0.15, 0], cut: 0 })),
    rod('iron', [rim, rim, h, 'x', 16], [h / 2, 0, 0]),
    ring(lugged ? 'body' : 'steel', [rim, rim * 0.125, 'x', 16], [h, 0, 0]),
    rod(lugged ? 'body' : 'trim', [rim * 0.48, rim * 0.63, h * 0.4, 'x', 10], [h, 0, 0]),
    orbit(6, 'x', rod('chrome', [0.026, 0.026, 0.04, 'x', 6], [h, rim * 0.76, 0])),
  ];
  return pair(name, shape, [carX, radius, carZ], bone, home, { axle: front ? 'front' : 'rear', radius, delay: 0.2 });
}
