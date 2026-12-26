import { box, rod, scaled, twin } from '../../parts/pieces.js';
import { SHAPES } from './forge.js';

// The right arm always survives a match. One-handed tools go there, long blades regrip with both hands.
const head = 'head';
const back = 'chest';
const hip = 'pelvis';
const wrist = 'foreArmR';
const side = 'upperArm';
const shin = 'calf';

const Q = Math.PI / 2;

// Vehicle socket [x,y,z,pitch], bone, robot socket [x,y,z,roll], scale, paired, deployment.
const homes = {
  kusari: [[0.88, 1.08, -0.65, Q], side, [0.51, 0.06, 0.58], 1, false, 'out'],
  daikatana: [[1.02, 0.99, -0.34, Q], 'foreArm', [0.24, -0.6, 0.08, -0.26], 0.81, true, 'slash'],
  scent: [[0.38, 1.27, -1.24, 0], hip, [0.39, 0.15, 0.4, -0.15], 1, true],
  gate: [[0, 1.99, -1.24, Q], wrist, [-0.5, -0.35, 0.13], 0.9, false, 'shield'],
  bell: [[0, 0.55, -2.99, 0], head, [0, 0.22, -0.53], 0.8],
  shroud: [[0.99, 1.46, -2.05, 0], back, [0.58, 0.12, -0.6, 0.23], 1, true],
  boom: [[1.24, 1.02, 0.36, Q], wrist, [-0.35, -0.76, 0, 0.26], 1, false, 'slash'],
  anchor: [[0.81, 0.49, -2.75, 0], wrist, [-0.41, -0.43, 0], 0.84],
  weight: [[0, 1.2, -3, 0], back, [0, -0.46, -1.42], 1],
  menpo: [[0.58, 0.99, 2.28, 0], head, [0.21, 0.19, 0.64], 0.86, true],
  scrap: [[1.39, 1.63, 0, 0], 'foreArm', [0.49, -0.4, 0.4], 0.89, true, 'out'],
  purge: [[0.83, 2.42, -2.26, 0], back, [0.89, 0.49, -1.69], 1.14, true],
  kiln: [[0, 2, 2.67, 0], back, [0, -0.44, 1.15], 1.2],
  tongs: [[-1.35, 1.57, 0.1, Q], wrist, [-0.58, -0.5, 0, 0.2], 1.32, false, 'slash'],
  griddle: [[1.32, 1.96, -1.1, Q], side, [0.54, 0.25, 0.44], 1.23, true, 'shield'],
  breaker: [[0.75, 1.76, 2.6, 1.25], head, [0.36, 0.35, 0.2], 1, true],
  fault: [[1.34, 1.36, 0.1, 0], shin, [0.44, -0.36, 0.24], 1, true],
  spine: [[0, 1.82, -3.1, 0], back, [0, 0.65, -1.82], 1.26],
  kama: [[0.71, 0.96, 0.98, Q], 'hand', [0.21, -0.24, 0.22], 0.8, true, 'slash'],
  tanto: [[-0.41, 0.91, -0.81, -Q], wrist, [-0.24, -0.52, 0.1], 0.91, false, 'slash'],
  lattice: [[0.51, 0.78, -0.86, -0.57], back, [0.55, 0.5, -0.47, -0.42], 0.96, true],
  tengu: [[1.44, 1.11, 0.61, Q], head, [0.28, 0.42, -0.17], 0.92, true],
  naginata: [[0.51, 0.58, -0.5, Q], back, [-0.92, -0.35, -0.96, 0.3], 1, false, 'grip'],
  updraft: [[1.1, 0.69, -1.66, Q], shin, [0.48, -0.44, 0], 1, true],
  banner: [[0.87, 2.2, -0.46, 0], back, [0.65, 0.54, -0.89], 1],
  nodachi: [[0.6, 1.89, 1.44, Q], back, [-0.48, -0.57, -1.03, 0.49], 1.12, false, 'grip'],
  bulwark: [[1.66, 1.39, -1.14, Q], side, [0.82, 0.4, 0.48], 1, true, 'shield'],
  iaido: [[0.36, 1, 0.58, Q], hip, [-1.03, 0.04, -0.13, 0.4], 0.94, false, 'grip'],
  gyro: [[0, 1.15, 1.77, Q], back, [0, -0.17, -0.77], 0.91],
  feint: [[0.7, 1.08, -2.39, 0], side, [0.38, 0.12, 0.24], 0.93, true],
  halo: [[0.44, 0.83, -1.84, 0], back, [0.49, 0.91, -0.57, 0.2], 0.82, true],
  javelin: [[0.56, 0.93, -1.08, Q], back, [-0.44, -0.35, -1.07, 0.36], 1, false, 'grip'],
  phase: [[0.58, 0.8, 0, Q], hip, [0.52, 0.1, -0.1], 0.88, true],
};

function build(name) {
  const [[x, y, z, pitch], joint, [a, b, c, roll = 0], size, mirror = false, use] = homes[name];
  const bone = !mirror && joint === side ? 'upperArmL' : joint;
  const work = { car: { p: [x * 1.1, y + 0.2, z * 1.1], r: [pitch - 0.4, 0, 0] },
    bot: { p: [a * 1.16, b + 0.1, c * 1.12], r: [use === 'slash' ? 1.78 : 0.14, 0, roll - 0.19] } };
  if (use === 'grip') Object.assign(work, { bone: 'grip', bot: { p: [0, 0, 0] } });
  if (use === 'shield') work.bot = { p: [a * 0.8, b, c + 0.58] };
  if (use === 'out') work.bot = { p: [a * 1.8, b, c + 0.45], r: [0, 0, Q] };
  const base = { mirror, bone, delay: joint === head ? 0.08 : joint === hip ? 0.2 : 0.15,
    car: { p: [x, y, z], r: [pitch, 0, 0] }, bot: { p: [a, b, c], r: [0, 0, roll] } };
  return [
    { ...base, name: name + 'Unit', work, shape: scaled(size, ...SHAPES[name].flat(Infinity)), breaks: true },
    { ...base, name: name + 'Shear', when: 'lost', shape: [
      rod('iron', [0.1, 0.13, 0.19, 'z', 7]), rod('ember', [0.066, 0.07, 0.21, 'z', 7], [0, 0, 0], { glow: true }),
    ] },
  ];
}
export const SIGN_FORGES = Object.fromEntries(Object.keys(homes).map((name) => [name, () => build(name)]));

// Lacquered lames with an exposed lip, rivets and brass ties.
function lames(width, n) {
  return Array.from({ length: n }, (_, i) => {
    const y = -i * 0.145;
    const z = i * 0.044;
    return [
      box('dark', [width, 0.18, 0.11], [0, y, z], { cut: 0.022 }),
      box('body', [width * 0.95, 0.1, 0.06], [0, y, z + 0.056]),
      twin(rod('brass', [0.029, 0.035, 0.04, 'z', 8], [width * 0.34, y, z + 0.094])),
    ];
  });
}

export const ONI_PLATES = [
  { name: 'sode', mirror: true, shape: lames(0.87, 4), delay: 0.1,
    car: { p: [0.67, 1.06, -1.48], r: [-Q, 0, 0] },
    bone: 'chest', bot: { p: [1.3, 0.88, 0.44], r: [0.26, 0.61, -0.08] } },
  { name: 'skirtPlate', mirror: true, shape: lames(0.44, 3), delay: 0.22,
    car: { p: [0.74, 1.11, 2.32], r: [-Q, 0, 0] },
    bone: 'pelvis', bot: { p: [0.38, 0.09, 0.56], r: [-0.4, 0.34, 0] } },
];
