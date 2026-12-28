// Punchline. A clown car and its boxer, in plain shapes: what is shown if the forged machine cannot be fetched.
import { RIG } from '../../config/rigs/punchline.js';
import { box, lathe, loft, plate, ring, rod, row, twin } from '../../parts/pieces.js';
import { boot, frame, jets, machine, metal, pair, part, Q, wheel } from '../road/frame.js';

const colors = {
  body: metal(0xa72e2a, 0.4, 0.5), shade: metal(0x344b83, 0.35, 0.5), trim: metal(0xc99b32, 0.45, 0.5),
  bone: metal(0xe5d5b5, 0.15, 0.6), signal: { hex: 0xffc66b }, glass: metal(0x2c3036, 0.9, 0.06, 'polish'),
};

const ball = (color, r, at = [0, 0, 0], squash = 1) => lathe(color, [[0, r * squash], [0.5 * r, 0.87 * r * squash],
  [0.87 * r, 0.5 * r * squash], [r, 0], [0.87 * r, -0.5 * r * squash], [0.5 * r, -0.87 * r * squash],
  [0, -r * squash]], 'y', at, { sides: 16 });
const dome = (w, h) => [[-w, -h], [w, -h], [w, 0], [w * 0.7, h * 0.75], [0, h], [-w * 0.7, h * 0.75], [-w, 0]];
const guard = (color, long) => [
  loft(color, [[-long, dome(0.16, 0.1)], [-long * 0.5, dome(0.24, 0.26)], [long * 0.5, dome(0.24, 0.26)],
    [long, dome(0.16, 0.1)]]),
  box('trim', [0.05, 0.05, long * 1.5], [0.22, -0.2, 0], { cut: 0.01 }),
];

const body = [
  part('nose', [ball('body', 0.36), rod('trim', [0.2, 0.2, 0.1, 'z', 14], [0, 0, -0.32])],
    [0, 1.12, 1.92], 'head', [0, 0.14, 0.36]),
  part('bonnet', [
    loft('trim', [[-0.55, dome(0.7, 0.26)], [0.1, dome(0.66, 0.22)], [0.5, dome(0.5, 0.12)]]),
    row(3, [0, 0, 0.24], box('shade', [0.5, 0.04, 0.05], [0, 0.24, -0.24])),
  ], [0, 1.06, 1.14], 'chest', [0, 0.16, 0.34], { car: [0.12, 0, 0], bot: [Q, 0, 0] }),
  part('grin', [
    box('body', [1.16, 0.34, 0.12], [0, 0, 0], { cut: 0.08 }),
    row(7, [0.14, 0, 0], box('bone', [0.125, 0.24, 0.07], [0, 0, 0.06], { cut: 0.02 })),
  ], [0, 0.66, 1.84], 'pelvis', [0, 0.02, 0.36]),
  pair('door', [
    box('bone', [0.12, 0.62, 0.9], [0, 0, 0], { cut: 0.04 }),
    plate('body', [[0, 0.2], [0.06, 0.06], [0.2, 0.05], [0.09, -0.04], [0.13, -0.19], [0, -0.1], [-0.13, -0.19],
      [-0.09, -0.04], [-0.2, 0.05], [-0.06, 0.06]], [0.03, 0, 'x'], [0.07, 0, 0]),
    box('shade', [0.13, 0.12, 0.86], [0.01, -0.36, 0], { cut: 0.02 }),
  ], [0.88, 0.86, 0.02], 'upperArm', [0.16, -0.3, 0], { bot: [Q, 0, 0] }),
  pair('wing', guard('body', 0.62), [0.92, 0.8, 1.1], 'upperArm', [0.1, 0.16, 0], { bot: [0, 0, -0.3] }),
  pair('quarter', guard('shade', 0.66), [0.92, 0.8, -1.25], 'calf', [0.06, -0.3, 0.06], { bot: [Q, 0, 0] }),
  part('tent', [
    lathe('bone', [[0, 0.62], [0.1, 0.5], [0.72, 0.08], [0.76, -0.06], [0, -0.04]], 'y', [0, 0, 0], { sides: 16 }),
    ring('body', [0.75, 0.05, 'y', 16], [0, -0.03, 0]),
    ball('trim', 0.08, [0, 0.68, 0]), rod('iron', [0.02, 0.02, 0.4, 'y', 6], [0, 0.86, 0]),
    plate('body', [[0, 0.08], [0.34, 0], [0, -0.08]], [0.02, 0, 'z'], [0.02, 0.98, 0]),
  ], [0, 1.94, -0.2], 'head', [0, 0.44, 0]),
  part('cabin', [loft('glass', [[-0.56, dome(0.7, 0.34)], [0.2, dome(0.7, 0.34)], [0.6, dome(0.64, 0.05)]])],
    [0, 1.5, -0.2], 'chest', [0, 0, -0.5], { bot: [-Q, 0, 0] }),
  part('ruff', [
    lathe('bone', [[0.2, 0.1], [0.5, 0.12], [0.86, -0.02], [0.5, 0.02], [0.2, 0.02]], 'y', [0, 0, 0], { sides: 18 }),
    twin(plate('body', [[0, 0.05], [0.26, 0.14], [0.26, -0.14], [0, -0.05]], [0.08, 0.02, 'z'], [0.02, -0.1, 0.72])),
  ], [0, 1.0, -1.1], 'chest', [0, 0.5, 0.06]),
  pair('bumper', [box('bone', [0.72, 0.15, 0.14], [0, 0, 0], { cut: 0.04 })], [0.38, 0.4, 2.0], 'foreArm',
    [0, -0.5, 0.1], { bot: [0, 0, Q] }),
  pair('glove', [ball('body', 0.44, [0, -0.2, 0], 1.12), ball('body', 0.18, [-0.3, 0.02, 0.14]),
    rod('bone', [0.36, 0.36, 0.2, 'y', 14], [0, 0.24, 0])], [0.4, 0.8, -1.5], 'hand', [0, -0.3, 0],
  { car: [Q, 0, 0] }),
  pair('sideLift', row(5, [0, 0.12, 0], ring('body', [0.17, 0.04, 'y', 12], [0, -0.24, 0])), [0.5, 1.2, -1.0],
    'upperArm', [0, -0.5, 0]),
];

export const MODEL = machine(colors, frame(RIG, 0.42, 1.1, [0.2, -0.9, 1.4, -1.5]), body, [
  jets(0.1, [0.42, 0.42, -2.0], 'chest', [0.42, -0.1, -0.6],
    { bone: 'foot', p: [0.3, 0.2, -0.3], r: [0.2, Math.PI, 0] }),
  boot(1.4, [0.46, 0.4, 0.4], RIG.ankle),
  wheel('frontWheel', 0.47, 0.32, 0.92, 0.8, 'chest', [0.94, 0.78, -0.42],
    { axle: 'front', bot: [0.3, 0.5, 0], gear: { bone: 'foot', p: [0.3, 0.16, 0.1] } }),
  wheel('rearWheel', 0.47, 0.34, 0.92, -1.3, 'calf', [0.34, -0.36, -0.2],
    { gear: { bone: 'foot', p: [0.3, 0.16, -0.1] } }),
]);
