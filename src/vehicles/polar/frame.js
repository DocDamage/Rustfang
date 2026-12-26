// Shared mechanical stock. The locations of the folded limbs come from each machine's own hull.
import { assemble } from '../../parts/assemble.js';
import { limb, thrifty } from '../../parts/fittings.js';
import { fist } from '../../parts/mechanics.js';
import { METALS } from '../../parts/metals.js';
import { box, plate, rod, row, scaled, twin } from '../../parts/pieces.js';

export const Q = Math.PI / 2;

export function part(name, shape, car, bone, bot, delay = 0.12, flags = {}) {
  const home = ([x, y, z, a = 0, b = 0, c = 0]) => ({ p: [x, y, z], r: [a, b, c] });
  return { name, shape, car: home(car), bone, bot: home(bot), delay, ...flags };
}

export function pair(name, shape, car, bone, bot, delay, flags) {
  return part(name, shape, car, bone, bot, delay, { mirror: true, ...flags });
}

export function build([body, shade, trim, edge, light, glass], ...parts) {
  const paint = (hex, shine, skin = 'scuffs') => ({ hex, shine, wear: 0.38, skin });
  return {
    colors: {
      ...METALS, body: paint(body, 0.43), shade: paint(shade, 0.22, 'works'), trim: paint(trim, 0.52),
      edge: paint(edge, 0.7, 'polish'), glass: paint(glass, 0.93, 'polish'), cable: paint(trim, 0.35),
      light: { hex: light }, stop: { hex: 0xff4234 },
    },
    decals: {},
    parts: assemble(parts).map(thrifty),
  };
}

// The top of each folded strut (+Y) faces the front of its limb (+Z).
function strut(name, length, width, at, color, point) {
  const z = length * 0.35;
  const half = width * 0.71;
  const shell = [[-half, -z], [half, -z], [half * 0.95, z * 0.44], [0, z * point], [-half, z * 0.58]];
  const depth = width * 0.79;
  return pair(name, [
    limb(length, width, depth),
    plate(color, shell, [0.09, 0.015, 'y'], [0, depth * 0.75, 0]),
    plate('trim', [[-half, -z], [half, -z], [0, -z * 0.05]], [0.02, 0, 'y'], [0, depth * 0.75 + 0.05, 0]),
    rod('edge', [0.047, 0.047, 0.045, 'y', 6], [0, depth * 0.75 + 0.064, -z * 0.7]),
    box('seam', [width * 1.3, 0.04, 0.052], [0, depth * 0.75 + 0.05, -z * 0.96]),
  ], at, name, [0, -length / 2, 0, Q], name === 'calf' ? 0.22 : 0.11);
}

export function frame(rig, width, point, { upper, fore, thigh, calf, hands, hips, spine, head }) {
  return [
    strut('upperArm', rig.arms.L.upper, width * 0.84, upper, 'shade', point),
    strut('foreArm', rig.arms.L.fore, width, fore, 'body', point),
    strut('thigh', rig.thigh, width, thigh, 'shade', point),
    strut('calf', rig.calf, width * 1.15, calf, 'body', point),
    pair('gauntlet', scaled(0.77, fist('trim')), hands, 'hand', [0, -0.17, 0], 0.2),
    part('hipBeam', [
      box('dark', [0.92, 0.4, 0.52], [0, 0, 0], { cut: 0.08 }),
      box('body', [0.96, 0.16, 0.56], [0, 0.14, 0], { cut: 0.04 }),
      twin(rod('trim', [0.18, 0.2, 0.1, 'x', 8], [0.46, 0, 0])),
      box('edge', [0.29, 0.28, 0.1], [0, 0.07, 0.29], { cut: 0.045 }),
      box('light', [0.12, 0.12, 0.02], [0, 0.08, 0.35], { turn: [0, 0, Q / 2], glow: true }),
    ], hips, 'pelvis', [0, 0, 0], 0.075),
    part('vertebrae', [
      box('iron', [0.38, 0.45, 1.36], [0, 0, 0], { cut: 0.06 }),
      row(5, [0, 0, 0.13], box('shade', [0.6, 0.54, 0.108], [0, 0, 0.29], { cut: 0.024 })),
      twin(rod('steel', [0.067, 0.067, 0.98, 'z', 8], [0.3, 0, 0.1])),
      row(3, [0, 0, 0.13], box('trim', [0.34, 0.045, 0.061], [0, 0.283, 0.39])),
      box('dark', [0.94, 0.62, 0.51], [0, 0, -0.49], { cut: 0.11 }),
    ], spine, 'chest', [0, -0.44, 0, Q], 0.04),
    part('kabuto', [
      rod('shade', [0.275, 0.34, 0.41, 'y', 9], [0, 0.25, 0]),
      rod('body', [0.122, 0.38, 0.22, 'y', 9], [0, 0.47, 0]),
      twin(...[0, 1, 2].map((i) => box(i === 2 ? 'trim' : 'body', [0.125, 0.15, 0.48],
        [0.31 + i * 0.045, 0.31 - i * 0.109, -0.075], { turn: [0.13, 0.14, 0.37], cut: 0.02 }))),
      twin(box('light', [0.165, 0.044, 0.04], [0.11, 0.264, 0.316], { turn: [0, 0.26, 0.22], glow: true })),
      twin(box('edge', [0.38, 0.064, 0.22], [0.161, 0.363, 0.28], { turn: [0, 0.2, 0.26] })),
      plate('edge', [[-0.206, 0.203], [0, 0.161], [0.206, 0.203], [0.13, -0.015], [-0.13, -0.015]],
        [0.126, 0.018, 'z'], [0, 0, 0.278]),
      row(4, [0.051, 0, 0], box('seam', [0.025, 0.113, 0.035], [0, 0.078, 0.334])),
    ], head, 'head', [0, 0, 0], 0.18),
  ];
}
