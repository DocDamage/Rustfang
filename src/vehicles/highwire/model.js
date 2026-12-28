// Highwire. The streamliner and its harlequin in plain shapes: what is shown if the forged machine cannot be fetched.
import { RIG } from '../../config/rigs/highwire.js';
import { box, lathe, loft, orbit, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { boot, frame, jets, machine, metal, pair, part, Q, wheel } from '../road/frame.js';

const colors = {
  body: metal(0x732b3c, 0.4, 0.4), shade: metal(0x24232b, 0.3, 0.4), trim: metal(0xb58a50, 0.65, 0.4),
  bone: metal(0xe4d5b5, 0.2, 0.5), signal: { hex: 0x64c7d0 }, glass: metal(0x3f8d98, 0.9, 0.05, 'polish'),
};

const keel = (w, low, top) => [[-w, low], [w, low], [w * 0.8, top * 0.6], [0, top], [-w * 0.8, top * 0.6]];
const horn = (color) => [
  loft(color, [[-0.9, keel(0.03, -0.02, 0.03)], [-0.4, keel(0.1, -0.05, 0.1)], [0.3, keel(0.13, -0.08, 0.13)],
    [0.7, keel(0.08, -0.05, 0.07)]]),
  lathe('trim', [[0, 0.09], [0.07, 0], [0, -0.13]], 'y', [0, -0.06, -0.92], { sides: 6 }),
];
const hook = [
  tube('trim', [[0, 0, 0], [0.05, -0.2, 0.22], [0.05, -0.5, 0.3], [0.03, -0.76, 0.08], [0, -0.74, -0.3]], 0.05),
  rod('bone', [0.06, 0.06, 0.24, 'y', 8]),
];

const body = [
  part('nose', [
    loft('bone', [[-0.7, keel(0.42, -0.14, 0.26)], [0.1, keel(0.26, -0.1, 0.15)], [0.86, keel(0.03, -0.02, 0.03)]]),
    twin(box('body', [0.2, 0.03, 0.4], [0.16, 0.16, -0.36], { turn: [0.2, 0.3, 0.3] })),
  ], [0, 0.32, 2.2], 'chest', [0, 0.02, 0.24], { bot: [-Q, 0, 0] }),
  part('bonnet', [loft('body', [[-0.7, keel(0.46, -0.1, 0.3)], [0.7, keel(0.36, -0.1, 0.18)]]),
    row(4, [0, 0, 0.3], box('shade', [0.5, 0.03, 0.12], [0, 0.26, -0.45], { turn: [0.08, 0, 0] }))],
  [0, 0.46, 0.9], 'chest', [0, 0.1, -0.22], { bot: [-Q, 0, 0] }),
  part('canopy', [loft('glass', [[-0.44, keel(0.24, -0.04, 0.12)], [0, keel(0.28, -0.04, 0.24)],
    [0.5, keel(0.1, -0.04, 0.04)]])], [0, 0.74, 0.2], 'chest', [0, 0.28, 0.24], { bot: [-Q, 0, 0] }),
  part('maskHelm', [
    plate('bone', [[0, -0.42], [0.18, -0.1], [0.24, 0.2], [0, 0.14], [-0.24, 0.2], [-0.18, -0.1]], [0.1, 0.02, 'z']),
    twin(box('signal', [0.11, 0.03, 0.04], [0.1, 0.05, 0.06], { glow: true, turn: [0, 0, 0.3] })),
    lathe('trim', [[0, 0.8], [0.03, 0.6], [0.06, 0.5], [0.02, 0.4], [0.06, 0.2], [0, 0.2]], 'y', [0, 0, -0.1]),
  ], [0, 0.72, -0.5], 'head', [0, 0.2, 0.2]),
  part('truss', [
    twin(rod('trim', [0.035, 0.035, 1.5, 'z', 8], [0.16, 0, 0]),
      rod('trim', [0.03, 0.03, 1.5, 'z', 8], [0.1, 0.18, 0])),
    row(5, [0, 0, 0.32], box('trim', [0.34, 0.03, 0.03], [0, 0.02, -0.64])),
  ], [0, 0.82, -0.9], 'chest', [0, -0.3, -0.34], { bot: [Q, 0, 0] }),
  part('ring', [ring('trim', [0.74, 0.035, 'z', 24]), orbit(8, 'z', plate('bone', [[-0.1, 0.7], [0.1, 0.7],
    [0.16, 0.95], [0, 0.84], [-0.16, 0.95]], [0.03, 0, 'z'])), orbit(8, 'z', box('shade', [0.012, 0.7, 0.012],
    [0, 0.36, 0]))], [0, 0.5, -1.5], 'chest', [0, 0.2, -0.56], { car: [Q, 0, 0] }),
  pair('wing', [loft('bone', [[-0.8, keel(0.12, -0.08, 0.1)], [0.1, keel(0.14, -0.1, 0.13)],
    [0.8, keel(0.02, -0.02, 0.03)]]), box('body', [0.05, 0.14, 0.8], [0.12, 0, -0.2], { cut: 0.02 })],
  [0.5, 0.5, 1.4], 'upperArm', [0.06, -0.1, 0], { bot: [Q, 0, 0] }),
  pair('door', [box('body', [0.1, 0.34, 0.9], [0, 0, 0], { cut: 0.03 }),
    box('trim', [0.11, 0.03, 0.92], [0.01, 0.17, 0])],
    [0.52, 0.5, 0.0], 'thigh', [0.1, -0.5, 0.06], { bot: [Q, 0, 0] }),
  pair('quarter', [loft('bone', [[-0.9, keel(0.06, -0.04, 0.05)], [0, keel(0.16, -0.12, 0.14)],
    [0.7, keel(0.1, -0.08, 0.08)]])], [0.46, 0.72, -1.6], 'calf', [0.06, -0.5, 0.04], { bot: [Q, 0, 0] }),
  part('hornL', horn('body'), [0.24, 1.02, -2.0], 'head', [0.42, 0.5, -0.06], { bot: [0.3, -1.3, 0] }),
  part('hornR', horn('shade'), [-0.24, 0.96, -2.0], 'head', [-0.42, 0.5, -0.06], { bot: [0.3, 1.3, 0] }),
  pair('coat', [loft('body', [[-0.9, keel(0.05, -0.01, 0.02)], [0.6, keel(0.24, -0.02, 0.04)]])],
    [0.26, 0.4, -1.9], 'pelvis', [0.4, -0.5, -0.36], { bot: [-Q, 0, 0.2] }),
  pair('sideLift', hook, [0.62, 0.36, 0.5], 'hand', [0, -0.3, 0.06], { car: [Q, 0, 0] }),
];

const roll = (name, z, bone, at, axle, foot) => wheel(name, 0.3, 0.17, 0.62, z, bone, at,
  { axle, spokes: 8, ...(foot && { gear: { bone: 'foot', p: foot } }) });

export const MODEL = machine(colors, frame(RIG, 0.3, 0.72, [0.6, -0.8, 1.9, -1.9]), body, [
  jets(0.08, [0.26, 0.42, -2.3], 'pelvis', [0.2, -0.06, -0.3],
    { bone: 'foot', p: [0.1, 0.2, -0.2], r: [0.2, Math.PI, 0] }),
  boot(0.62, [0.4, 0.3, 1.2], RIG.ankle),
  roll('noseWheel', 1.6, 'upperArm', [0.1, 0.02, -0.16], 'front'),
  roll('frontWheel', 0.7, 'pelvis', [0.44, 0.06, -0.06], 'front'),
  roll('midWheel', -1.05, 'thigh', [0.18, -0.34, -0.08], 'rear'),
  roll('rearWheel', -1.72, 'calf', [0.16, -0.18, -0.12], 'rear', [0.14, 0.12, 0.08]),
  roll('tailWheel', -2.4, 'calf', [0.16, -0.72, -0.12], 'rear', [0.14, 0.12, -0.12]),
]);
