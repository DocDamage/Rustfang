// A chopped cab with a slot for a windscreen, doors like vault doors, and a row of lamps on top. Same format as
// nose.js.
import { arch } from '../../parts/curves.js';
import { band, bar } from '../../parts/fittings.js';
import { box, lathe, loft, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

const ROOF = [
  loft('body', [[-0.62, 0.62, 0.03], [-0.5, 0.72, 0.1], [0, 0.74, 0.13], [0.4, 0.71, 0.1], [0.56, 0.64, 0.02]].map(
    ([z, w, high]) => [z, arch(w, -0.1, high, 5, 0.45)])),
  loft('shade', [[-0.6, 0.24, 0.045], [0, 0.27, 0.142], [0.52, 0.23, 0.055]].map(([z, w, y]) => (
    [z, [[-w, y - 0.05], [w, y - 0.05], [w, y], [-w, y]]]))),
  box('body', [0.5, 0.008, 0.42], [0, 0.142, -0.02], { decal: 'tombSkull', turn: [0, Math.PI, 0], cut: 0 }),
  // Drip rails and a hatch that has been welded, opened, and welded.
  twin(tube('chrome', [[0.64, -0.08, -0.56], [0.745, -0.08, -0.3], [0.75, -0.08, 0.3], [0.68, -0.08, 0.5]], 0.018,
    { sides: 6 }), row(5, [0, 0, 0.2], rod('steel', [0.016, 0.016, 0.03, 'y', 6], [0.62, 0.075, -0.05]))),
  tube('dark', [[-0.6, 0.06, -0.5], [-0.64, 0.4, -0.62], [-0.68, 0.86, -0.86]], 0.01, { sides: 4 }),
  plate('hot', [[0, 0], [-0.2, 0.05], [-0.18, -0.03], [-0.22, -0.1]], [0.012, 0, 'x'], [-0.68, 0.84, -0.86]),
  box('leather', [1.28, 0.05, 1.0], [0, -0.115, 0]),
  row(4, [0, 0, 0.25], box('iron', [1.3, 0.05, 0.05], [0, -0.145, 0])),
];

const lamp = (x) => [
  lathe('shade', [[0, -0.12], [0.06, -0.1], [0.1, -0.03], [0.11, 0.05], [0.095, 0.05]], 'z', [x, 0.12, 0],
    { sides: 14 }),
  lathe('lamp', [[0, 0.055], [0.06, 0.045], [0.095, 0.02], [0, 0]], 'z', [x, 0.12, 0.01], { glow: true, sides: 14 }),
  band('chrome', 0.104, 0.04, 'z', [x, 0.12, 0.045], 14),
  box('seam', [0.2, 0.012, 0.014], [x, 0.12, 0.072], { cut: 0 }), box('seam', [0.012, 0.2, 0.014], [x, 0.12, 0.072],
    { cut: 0 }),
  rod('iron', [0.02, 0.02, 0.09, 'y', 6], [x, 0.0, -0.02]),
];

const LAMP_BAR = [
  rod('chrome', [0.035, 0.035, 1.24, 'x', 10], [0, -0.03, 0]),
  ...[-0.48, -0.24, 0, 0.24, 0.48].map(lamp),
  twin(box('iron', [0.05, 0.14, 0.12], [0.6, -0.06, 0], { cut: 0.012 }),
    rod('steel', [0.024, 0.024, 0.04, 'x', 6], [0.635, -0.04, 0]),
    tube('cable', [[0.5, 0.0, -0.08], [0.56, -0.06, -0.1], [0.58, -0.12, -0.06]], 0.012, { sides: 4 })),
];

const WINDSCREEN = [
  box('glass', [1.16, 0.34, 0.05], [0, 0, 0], { taper: [0.94, 1, 0], decal: 'glare' }),
  box('body', [1.36, 0.09, 0.12], [0, -0.2, 0], { cut: 0.025 }),
    box('body', [1.3, 0.07, 0.1], [0, 0.2, 0], { cut: 0.02 }),
  twin(box('body', [0.1, 0.42, 0.12], [0.62, 0, -0.01], { turn: [0, 0, 0.1], cut: 0.025 }),
    // Bars, because a brick came through once and he had to stop.
    rod('steel', [0.018, 0.018, 0.4, 'y', 7], [0.2, 0, 0.06]),
      rod('steel', [0.018, 0.018, 0.4, 'y', 7], [0.42, 0, 0.055])),
  rod('steel', [0.018, 0.018, 0.4, 'y', 7], [0, 0, 0.06]),
  box('steel', [1.16, 0.026, 0.03], [0, 0.0, 0.07], { cut: 0 }),
  box('dark', [1.1, 0.3, 0.05], [0, 0, -0.05]), row(2, [0, 0.16, 0], box('iron', [1.14, 0.04, 0.04], [0, 0, -0.08])),
];

const EDGE = [[-0.54, -0.42], [0.5, -0.42], [0.58, -0.3], [0.58, 0.16], [0.46, 0.2], [-0.56, 0.2], [-0.58, -0.36]];

const DOOR = [
  plate('body', EDGE, [0.13, 0.03, 'x']),
  plate('shade', EDGE.map(([z, y]) => [z * 0.9, y * 0.84 - 0.01]), [0.03, 0.01, 'x'], [0.062, 0, 0]),
  box('shade', [0.012, 0.42, 0.86], [0.082, -0.115, 0], { cut: 0, decal: 'tombDoor' }),
  // The window is a letterbox.
  plate('body', [[-0.56, 0.2], [0.44, 0.2], [0.24, 0.56], [-0.5, 0.56]], [0.1, 0.02, 'x'], [-0.02, 0, 0]),
  plate('glass', [[-0.45, 0.26], [0.29, 0.26], [0.17, 0.48], [-0.42, 0.48]], [0.115, 0.004, 'x'], [-0.02, 0, 0],
    { decal: 'glare' }),
  row(3, [0, 0, 0.18], rod('steel', [0.015, 0.015, 0.26, 'y', 6], [0.05, 0.37, -0.1])),
  // Vault wheel instead of a handle, hinges and rivets.
  orbitWheel(0.115, 0.1, -0.12, -0.36),
  row(2, [0, 0.36, 0], box('steel', [0.08, 0.1, 0.12], [0.06, -0.12, 0.54], { cut: 0.015 })),
  row(5, [0, 0, 0.24], rod('steel', [0.018, 0.018, 0.03, 'x', 6], [0.082, 0.155, 0])),
  row(5, [0, 0, 0.24], rod('steel', [0.018, 0.018, 0.03, 'x', 6], [0.082, -0.385, 0])),
  box('leather', [0.03, 0.48, 0.96], [-0.075, -0.12, 0]), row(3, [0, 0.16, 0], box('iron', [0.05, 0.05, 1.0],
    [-0.085, -0.12, 0])),
];

/** A small hand wheel on a stalk, facing out of a door. */
function orbitWheel(radius, x, y, z) {
  return [lathe('chrome', [[radius - 0.018, 0.012], [radius + 0.012, 0.012], [radius + 0.012, -0.012],
    [radius - 0.018, -0.012], [radius - 0.018, 0.012]], 'x', [x + 0.02, y, z], { sides: 18 }),
  ...[0, Math.PI / 3, -Math.PI / 3].map((a) => box('chrome', [0.016, radius * 2, 0.024], [x + 0.02, y, z],
    { turn: [a, 0, 0], cut: 0 })),
  rod('steel', [0.034, 0.034, 0.09, 'x', 10], [x, y, z])];
}

const CAB_BACK = [
  loft('body', [[-0.1, 0.62], [0, 0.72], [0.12, 0.75]].map(([z, w]) => (
    [z, [[-w, -0.5], [w, -0.5], [w, 0.1], [w - 0.1, 0.52], [-w + 0.1, 0.52], [-w, 0.1]]]))),
  box('rubber', [0.84, 0.26, 0.03], [0, 0.3, -0.1], { cut: 0.01 }),
  box('glass', [0.76, 0.19, 0.03], [0, 0.3, -0.112], { decal: 'glare', cut: 0 }),
  row(5, [0.15, 0, 0], rod('steel', [0.016, 0.016, 0.3, 'y', 6], [0, 0.3, -0.14])),
  row(3, [0, 0.14, 0], box('shade', [1.1, 0.05, 0.04], [0, -0.22, -0.1])),
  // Two shovels crossed on the back wall, for afterwards.
  bar('wood', [-0.46, -0.46, -0.15], [0.3, 0.12, -0.16], 0.022),
    bar('wood', [0.46, -0.46, -0.17], [-0.3, 0.12, -0.18], 0.022),
  plate('steel', [[-0.08, 0.02], [0.08, 0.02], [0.08, 0.17], [0, 0.23], [-0.08, 0.17]], [0.02, 0.005, 'z'],
    [0.3, 0.1, -0.165], { turn: [0, 0, -0.92] }),
  plate('steel', [[-0.08, 0.02], [0.08, 0.02], [0.08, 0.17], [0, 0.23], [-0.08, 0.17]], [0.02, 0.005, 'z'],
    [-0.3, 0.1, -0.185], { turn: [0, 0, 0.92] }),
  box('dark', [1.3, 0.86, 0.04], [0, 0, 0.13]),
];

export const CAB_PARTS = [
  { name: 'roof', shape: ROOF, car: { p: [0, 2.83, 0.06] },
    bone: 'chest', bot: { p: [0, 0.52, -0.42], r: [-0.75, 0, 0] }, delay: 0.1 },
  { name: 'lampBar', shape: LAMP_BAR, car: { p: [0, 2.98, 0.4] },
    bone: 'chest', bot: { p: [0, 0.68, 0.32], r: [-0.12, 0, 0] }, delay: 0.14 },
  { name: 'windscreen', shape: WINDSCREEN, car: { p: [0, 2.52, 0.68], r: [-0.42, 0, 0] },
    bone: 'chest', bot: { p: [0, -0.52, -0.36], r: [0.2, Math.PI, 0] }, delay: 0.08 },
  { name: 'door', mirror: true, shape: DOOR, car: { p: [0.77, 2.1, 0.04] },
    bone: 'foreArm', bot: { p: [0.33, -0.44, 0.02], r: [UP, 0, 0] }, delay: 0.12 },
  { name: 'cabBack', shape: CAB_BACK, car: { p: [0, 2.18, -0.6] },
    bone: 'chest', bot: { p: [0, -0.02, -0.46], r: [0.05, 0, 0] }, delay: 0.1 },
];
