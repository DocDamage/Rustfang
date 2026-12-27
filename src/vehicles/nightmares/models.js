// The Nightmares in plain shapes, all cut from one pattern: what is shown if a built machine cannot be fetched.
import { RIGS } from '../../config/rigs/nightmares.js';
import { nightly } from '../../config/nightmares.js';
import { box, lathe, loft, plate, ring, rod, row, twin } from '../../parts/pieces.js';
import { boot, frame, jets, machine, metal, pair, part, Q, wheel } from '../road/frame.js';
import { COACHES } from './coaches.js';

const arch = (w, low, top) => [[-w, low], [w, low], [w, top * 0.6], [w * 0.7, top * 0.92], [0, top],
  [-w * 0.7, top * 0.92],
  [-w, top * 0.6]];
const guard = (color, long) => [
  loft(color, [[-long, arch(0.12, -0.1, 0.02)], [-long * 0.5, arch(0.17, -0.1, 0.22)],
    [long * 0.5, arch(0.17, -0.1, 0.22)],
    [long, arch(0.12, -0.1, 0.02)]]),
  box('trim', [0.05, 0.05, long * 1.5], [0.16, -0.1, 0], { cut: 0.01 }),
];
const tyre = (r, w, axis, at) => [rod('rubber', [r, r, w, axis, 20], at), ring('trim', [r * 0.66, 0.03, axis, 18], at),
  rod('shade', [r * 0.5, r * 0.5, w * 1.06, axis, 14], at)];

const LOADS = {
  none: () => [box('trim', [0.5, 0.05, 0.9], [0, 0, 0], { cut: 0.02 })],
  spare: () => tyre(0.42, 0.2, 'z', [0, -0.1, -0.1]),
  stacks: () => twin(lathe('shade', [[0, 0.6], [0.14, 0.6], [0.16, 0.5], [0.1, 0.42], [0.1, -0.3], [0, -0.3]], 'y',
    [0.26, 0, 0]),
    ring('trim', [0.12, 0.03, 'y', 14], [0.26, 0.2, 0])),
  boom: () => [twin(rod('body', [0.06, 0.06, 1.5, 'y', 8], [0.26, 0.4, 0], { turn: [-0.5, 0, 0.16] })),
    rod('trim', [0.16, 0.16, 0.24, 'x', 14], [0, 1.06, -0.36]), rod('iron', [0.02, 0.02, 0.6, 'y', 6], [0, 0.74, -0.5]),
    rod('bone', [0.2, 0.2, 0.6, 'x', 14], [0, -0.1, 0.2])],
  spool: () => [rod('steel', [0.42, 0.42, 0.9, 'x', 20], [0, 0.2, 0]),
    twin(rod('trim', [0.6, 0.6, 0.09, 'x', 20], [0.5, 0.2, 0]))],
  jars: () => [[-0.32, 0.4], [0.32, 0.4], [-0.32, -0.4], [0.32, -0.4]].map(([x, z]) => lathe('bone',
    [[0, 0.4], [0.16, 0.38],
    [0.2, 0.3], [0.3, 0.1], [0.28, -0.14], [0, -0.16]], 'y', [x, 0, z], { sides: 14 })),
  coils: () => [0.4, -0.5].map((z) => [lathe('trim', [[0, 0.7], [0.16, 0.6], [0.2, 0.46], [0.1, 0.3], [0.1, -0.1],
    [0, -0.1]],
    'y', [0, 0, z], { sides: 16 }), row(4, [0, 0.1, 0], ring('signal', [0.13, 0.03, 'y', 14], [0, -0.02, z]))]),
  lanterns: () => twin(box('signal', [0.16, 0.3, 0.16], [0.7, -0.5, 0.4], { cut: 0.02, glow: true }),
    box('trim', [0.22, 0.08, 0.22], [0.7, -0.3, 0.4], { cut: 0.03 })),
};
const HEADS = {
  helm: () => [lathe('body', [[0, 0.24], [0.2, 0.18], [0.3, 0.02], [0.32, -0.08], [0, -0.06]], 'y', [0, 0, 0],
    { sides: 16 }),
    box('trim', [0.5, 0.05, 0.16], [0, -0.04, 0.26], { cut: 0.02 })],
  crest: () => [lathe('body', [[0, 0.2], [0.18, 0.14], [0.26, -0.04], [0, -0.06]], 'y', [0, 0, 0], { sides: 16 }),
    plate('trim', [[-0.3, 0], [0.2, 0.04], [0.3, 0.2], [-0.2, 0.34]], [0.05, 0.01, 'x'], [0, 0.12, 0])],
  lamps: () => [lathe('body', [[0, 0.18], [0.24, 0.1], [0.28, -0.08], [0, -0.06]], 'y', [0, 0, 0], { sides: 14 }),
    row(4, [0.16, 0, 0], rod('signal', [0.075, 0.075, 0.1, 'z', 12], [0, 0.24, 0.12], { glow: true }))],
};

function coach(id) {
  const { long, wide: w, floor, hood, roof, cab: [ahead, back], front, rear, load, head, paint } = COACHES[id];
  const rig = RIGS[id];
  const [body, shade, trim, bone] = paint;
  const colors = {
    body: metal(body, 0.4, 0.45), shade: metal(shade, 0.35, 0.45), trim: metal(trim, 0.6, 0.4),
      bone: metal(bone, 0.2, 0.5),
    signal: { hex: 0xffcf7a }, glass: metal(0x4a5560, 0.9, 0.06, 'polish'),
  };
  const nose = long / 2 - 0.15;
  const tall = hood - floor;
  const mid = (nose + ahead) / 2;
  const [r, tyreWide, x, z] = front;
  return machine(colors, frame(rig, floor, 1, [0.2, -0.9, nose - 0.5, -long / 2 + 0.7]), [
    part('grille', [
      plate('trim', [[-0.3, 0.3], [0, 0.42], [0.3, 0.3], [0.26, -0.24], [0, -0.42], [-0.26, -0.24]], [0.1, 0.02, 'z']),
      row(5, [0.09, 0, 0], box('shade', [0.03, 0.5, 0.05], [0, 0, 0.06])),
    ], [0, floor + tall * 0.55, nose], 'chest', [0, -0.04, 0.44]),
    part('bonnet', [loft('body', [[-(nose - ahead) / 2, arch(w * 0.8, 0, tall)],
      [(nose - ahead) / 2, arch(w * 0.5, 0, tall * 0.84)]]),
      twin(row(4, [0, 0, 0.16], box('shade', [0.03, 0.2, 0.08], [w * 0.66, tall * 0.5, -0.3])))],
    [0, floor, mid], 'chest', [0, 0.2, 0.3], { bot: [Q, 0, 0] }),
    part('cabin', [loft('glass', [[-(ahead - back) / 2, arch(w * 0.86, 0, roof - hood)],
      [(ahead - back) / 2, arch(w * 0.8, 0, (roof - hood) * 0.7)]])],
      [0, hood, (ahead + back) / 2], 'chest', [0, 0, -0.44], { bot: [-Q, 0, 0] }),
    part('trunk', [loft('shade', [[-0.5, arch(w * 0.6, 0, tall * 0.7)], [0.5, arch(w * 0.9, 0, tall)]])],
      [0, floor, -long / 2 + 0.7], 'pelvis', [0, 0, -0.1], { bot: [-Q, 0, 0] }),
    pair('door', [box('body', [0.1, tall * 0.9, 0.9], [0, 0, 0], { cut: 0.03 }), box('trim', [0.05, 0.04, 0.16],
      [0.07, 0.12, -0.28])],
      [w * 0.94, floor + tall * 0.5, (ahead + back) / 2], 'foreArm', [0.16, -0.36, 0], { bot: [Q, 0, 0] }),
    pair('wing', guard('body', r * 1.3), [x, r * 1.72, z], 'upperArm', [0.1, 0.16, 0], { bot: [0, 0, -0.3] }),
    pair('quarter', guard('body', r * 1.3), [x, Math.max(rear[0] * 1.72, r * 1.72), rear[3]], 'calf', [0.06, -0.3, 0.1],
      { bot: [Q, 0, 0] }),
    pair('lamp', [rod('signal', [0.13, 0.13, 0.04, 'z', 16], [0, 0, 0.1], { glow: true }),
      rod('trim', [0.16, 0.1, 0.18, 'z', 16])], [w * 0.8, hood - 0.18, nose - 0.2], 'chest', [0.42, 0.14, 0.36]),
    pair('bumper', [box('trim', [w, 0.12, 0.12], [0, 0, 0], { cut: 0.03 })], [w * 0.5, floor - 0.1, nose + 0.1],
      'foreArm',
      [0, -0.5, 0.1], { bot: [0, 0, Q] }),
    part('load', LOADS[load](), [0, load === 'lanterns' ? roof : Math.max(hood, roof - 0.2), -long / 2 + 1], 'chest',
      [0, 0.24, -0.62]),
    part('crown', HEADS[head](), [0, floor + 0.2, 0.2], 'head', [0, 0.26, 0]),
  ], [
    jets(0.09, [w * 0.5, floor - 0.12, -long / 2 + 0.1], 'chest', [0.36, -0.1, -0.56],
      { bone: 'foot', p: [0.24, 0.2, -0.3], r: [0.2, Math.PI, 0] }),
    boot(1.2, [w * 0.5, floor, 0.4], rig.ankle),
    wheel('frontWheel', r, tyreWide, x, z, 'thigh', [0.28, -0.3, -0.06],
      { axle: 'front', bot: [0, 0, 0], gear: { bone: 'foot', p: [0.26, 0.14, 0.1] } }),
    wheel('rearWheel', rear[0], rear[1], rear[2], rear[3], 'calf', [0.3, -0.4, -0.16],
      { gear: { bone: 'foot', p: [0.26, 0.14, -0.1] } }),
  ]);
}

export const MODELS = nightly((row, id) => coach(id));
