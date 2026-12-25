// The nose: a bone skull for a grille, a slab bonnet split down the middle, the blower through it, and arches.
// Every part has a place on the truck and a place on the robot: [x, y, z] with +X to the driver's left, +Y up and
// +Z forward, and XYZ radians. `mirror: true` also makes the right-hand copy.
import { dome } from '../../parts/curves.js';
import { band, bar } from '../../parts/fittings.js';
import { box, lathe, loft, orbit, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

/** Half a skull seen from the front, from the crown down to the last tooth, squared off like something welded. */
const BROW = [[0, 0.52], [0.34, 0.5], [0.58, 0.4], [0.68, 0.2], [0.66, -0.02], [0.56, -0.12], [0.42, -0.16],
  [0.38, -0.44], [0, -0.46]];
const both = (half) => [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
const shrunk = (points, k, drop = 0) => points.map(([x, y]) => [x * k, y * k + drop]);
const SOCKET = [[-0.17, 0.1], [0.0, 0.15], [0.17, 0.08], [0.18, -0.08], [0.06, -0.14], [-0.13, -0.1]];

const GRILLE = [
  loft('bone', [[-0.22, both(BROW)], [-0.02, both(shrunk(BROW, 1.02))], [0.1, both(shrunk(BROW, 0.94))],
    [0.17, both(shrunk(BROW, 0.8, 0.02))]]),
  // Sockets sunk into it, each with a lamp a long way back.
  twin(plate('seam', SOCKET, [0.05, 0.01, 'z'], [0.27, 0.14, 0.165]),
    plate('dark', shrunk(SOCKET, 1.22), [0.05, 0.02, 'z'], [0.27, 0.14, 0.135]),
    lathe('hot', [[0, 0.06], [0.05, 0.05], [0.082, 0.02], [0.082, 0], [0, 0]], 'z', [0.27, 0.135, 0.18],
      { glow: true, sides: 14 }),
    band('steel', 0.086, 0.03, 'z', [0.27, 0.135, 0.19], 14),
    // Heavy lids, bolted on after the last bridge.
    box('shade', [0.42, 0.09, 0.14], [0.28, 0.295, 0.14], { turn: [0.2, 0, 0.2], cut: 0.025 }),
    row(2, [0.24, 0.05, 0], rod('chrome', [0.022, 0.022, 0.03, 'z', 6], [0.28, 0.3, 0.22]))),
  // The hole where a nose was, and the crack nobody will talk about.
  plate('seam', [[0, 0.11], [0.075, -0.07], [0.03, -0.05], [0, -0.09], [-0.03, -0.05], [-0.075, -0.07]],
    [0.03, 0, 'z'], [0, -0.03, 0.18]),
  tube('seam', [[-0.12, 0.5, 0.09], [-0.09, 0.4, 0.165], [-0.15, 0.34, 0.17], [-0.1, 0.27, 0.172]], 0.011,
    { sides: 4 }),
  row(3, [0.05, -0.07, 0.01], box('steel', [0.12, 0.018, 0.02], [-0.12, 0.38, 0.165], { cut: 0, turn: [0, 0, 0.3] })),
  // Cheek struts and a radiator showing between the teeth.
  twin(plate('bone', [[-0.1, 0.1], [0.12, 0.05], [0.1, -0.12], [-0.04, -0.2], [-0.12, -0.08]], [0.12, 0.03, 'z'],
    [0.5, -0.08, 0.12], { turn: [0, 0.3, 0] }),
    rod('steel', [0.024, 0.024, 0.03, 'z', 6], [0.52, -0.06, 0.2])),
  box('seam', [0.7, 0.24, 0.05], [0, -0.31, 0.13], { cut: 0 }), box('iron', [0.68, 0.22, 0.02], [0, -0.31, 0.155],
    { skin: 'mesh', cut: 0 }),
  ...[-0.29, -0.175, -0.06, 0.06, 0.175, 0.29].map((x, i) => [
    box(i === 4 ? 'brass' : 'bone', [0.095, 0.15, 0.09], [x, -0.235, 0.18], { taper: [1.08, 1, 0], cut: 0.018 }),
    box(i === 1 ? 'chrome' : 'bone', [0.088, 0.13, 0.085], [x, -0.39, 0.175], { taper: [0.9, 1, 0], cut: 0.018 })]),
  box('dark', [1.1, 0.8, 0.05], [0, 0.02, -0.24]),
  row(4, [0, 0.18, 0], box('iron', [1.0, 0.05, 0.05], [0, 0.02, -0.27])),
];

const CROWN = [[-0.78, 0.74, 0.17], [-0.3, 0.72, 0.19], [0.2, 0.68, 0.17], [0.58, 0.62, 0.11], [0.76, 0.56, 0.03]];

const BONNET = [
  loft('body', CROWN.map(([z, w, high]) => [z, [...dome(w, -0.3, high, 6, 0.4), [0.13, high], [0.13, high - 0.08]]])),
  // A black stripe runs back from the blower, edged in orange.
  loft('shade', CROWN.map(([z, w, high]) => [z, [[0.13, high - 0.04], [w * 0.44, high - 0.04], [w * 0.44, high + 0.008],
    [0.13, high + 0.012]]])),
  loft('hot', CROWN.map(([z, w, high]) => [z, [[w * 0.44, high - 0.05], [w * 0.5, high - 0.05], [w * 0.5, high + 0.004],
    [w * 0.44, high + 0.008]]])),
  // Gills, latches, a dent and the plate over the dent.
  row(5, [0.004, 0, 0.13], box('seam', [0.02, 0.2, 0.05], [0.7, -0.1, -0.2], { turn: [0.35, 0.05, 0], cut: 0 })),
  row(5, [0.004, 0, 0.13], box('shade', [0.035, 0.2, 0.03], [0.705, -0.1, -0.165],
    { turn: [0.35, 0.05, 0], cut: 0.008 })),
  ...[-0.62, 0.46].map((z) => [box('chrome', [0.05, 0.1, 0.05], [z < 0 ? 0.735 : 0.645, -0.2, z], { cut: 0.012 }),
    rod('steel', [0.03, 0.03, 0.05, 'x', 6], [z < 0 ? 0.75 : 0.66, -0.25, z])]),
  plate('steel', [[-0.12, -0.08], [0.1, -0.1], [0.13, 0.07], [-0.09, 0.09]], [0.02, 0.005, 'y'], [0.48, 0.165, 0.3],
    { turn: [0, 0, -0.18] }),
  ...[[-0.07, -0.05], [0.06, -0.06], [0.08, 0.04], [-0.06, 0.05]].map(([x, z]) => (
    rod('chrome', [0.014, 0.014, 0.03, 'y', 5], [0.48 + x, 0.18 - x * 0.18, 0.3 + z]))),
  box('dark', [0.56, 0.05, 1.3], [0.42, -0.02, -0.04]), row(5, [0, 0, 0.27], box('iron', [0.52, 0.09, 0.06],
    [0.42, -0.06, -0.04])),
  tube('iron', [[0.2, 0.06, -0.7], [0.3, 0.0, 0], [0.2, -0.02, 0.6]], 0.03),
];

/** The arch over a front wheel: a flat black flare with a purple cap, cut high so the tyre can come up into it. */
const FLARE = [
  plate('shade', [[-0.98, -0.42], [-0.94, -0.1], [-0.6, 0.2], [0.58, 0.2], [0.9, -0.08], [0.96, -0.36], [0.82, -0.36],
    [0.74, -0.1], [0.46, 0.09], [-0.48, 0.09], [-0.8, -0.14], [-0.84, -0.42]], [0.5, 0.03, 'x']),
  plate('body', [[-0.92, -0.06], [-0.59, 0.215], [0.57, 0.215], [0.88, -0.05], [0.84, 0.02], [0.56, 0.27],
    [-0.58, 0.27], [-0.9, 0.0]], [0.42, 0.015, 'x'], [-0.03, 0.01, 0]),
  // Lip rail, rivets and mud flap.
  tube('chrome', [[0.255, -0.38, -0.92], [0.255, -0.1, -0.88], [0.255, 0.16, -0.55], [0.255, 0.16, 0.54],
    [0.255, -0.08, 0.83], [0.255, -0.34, 0.9]], 0.02, { sides: 6 }),
  row(6, [0, 0, 0.19], rod('steel', [0.02, 0.02, 0.03, 'x', 6], [0.256, 0.12, 0])),
  row(4, [0, 0, 0.3], rod('steel', [0.02, 0.02, 0.03, 'y', 6], [0.12, 0.285, 0])),
  box('rubber', [0.46, 0.4, 0.03], [0, -0.56, -0.93], { turn: [0.08, 0, 0] }),
  box('bone', [0.2, 0.16, 0.012], [0, -0.54, -0.952], { turn: [0.08, 0, 0], decal: 'tombSkull' }),
  // Marker lamp and the brace to the frame.
  lathe('amber', [[0, 0.06], [0.03, 0.05], [0.045, 0.01], [0, 0]], 'z', [0.1, 0.08, 0.86], { glow: true, sides: 10 }),
  bar('iron', [-0.24, 0.0, -0.3], [-0.42, -0.2, -0.3], 0.035),
    bar('iron', [-0.24, 0.0, 0.3], [-0.42, -0.2, 0.3], 0.035),
  box('iron', [0.05, 0.09, 1.0], [-0.24, 0.1, 0]),
];

/** A roots blower with three trumpets and a belt as wide as a hand. */
const BLOWER = [
  box('steel', [0.5, 0.2, 0.74], [0, -0.1, 0], { cut: 0.03 }),
    box('chrome', [0.42, 0.2, 0.7], [0, 0.08, 0], { cut: 0.06 }),
  row(8, [0, 0, 0.082], box('steel', [0.45, 0.17, 0.02], [0, 0.08, 0], { cut: 0 })),
  // Injector hat with an open mouth.
  loft('hot', [[-0.3, [[-0.2, -0.04], [0.2, -0.04], [0.19, 0.06], [-0.19, 0.06]]],
    [0.1, [[-0.27, -0.04], [0.27, -0.04], [0.26, 0.2], [-0.26, 0.2]]],
    [0.34, [[-0.29, -0.02], [0.29, -0.02], [0.28, 0.24], [-0.28, 0.24]]]], [0, 0.23, 0]),
  box('seam', [0.5, 0.2, 0.03], [0, 0.34, 0.335], { cut: 0 }),
  ...[-0.165, 0, 0.165].map((x) => [lathe('chrome', [[0.045, -0.03], [0.05, 0.02], [0.078, 0.05], [0.07, 0.055],
    [0.04, 0.02], [0.04, -0.03]], 'z', [x, 0.34, 0.335], { sides: 14 }),
  box('brass', [0.012, 0.11, 0.05], [x, 0.34, 0.35], { cut: 0, turn: [0, 0.5, 0] })]),
  row(3, [0.17, 0, 0], rod('chrome', [0.018, 0.018, 0.03, 'y', 6], [0, 0.465, 0.12])),
  // Snout, pulleys, belt.
  rod('iron', [0.09, 0.11, 0.18, 'z', 12], [0, 0.06, 0.44]),
    rod('chrome', [0.13, 0.13, 0.13, 'z', 18], [0, 0.06, 0.55]),
  rod('steel', [0.15, 0.15, 0.13, 'z', 18], [0, -0.32, 0.55]),
  twin(box('rubber', [0.025, 0.4, 0.11], [0.146, -0.13, 0.55], { turn: [0, 0, 0.05], cut: 0 })),
  orbit(5, 'z', rod('seam', [0.024, 0.024, 0.14, 'z', 6], [0, 0.085, 0.55])).map((hole) => ({ ...hole, spin: undefined,
    at: [Math.sin(hole.spin[1]) * 0.085, 0.06 + Math.cos(hole.spin[1]) * 0.085, 0.552] })),
  // Fuel log and braided lines.
  twin(rod('brass', [0.025, 0.025, 0.6, 'z', 8], [0.25, 0.02, -0.02]),
    row(4, [0, 0, 0.15], tube('cable', [[0.25, 0.02, 0], [0.29, -0.06, 0], [0.24, -0.16, 0]], 0.014, { sides: 4 }))),
];

/** Four pipes a side, straight up and slightly out. They make a mohawk later. */
const ZOOMIES = [
  box('iron', [0.05, 0.1, 0.62], [0, 0, 0], { cut: 0.012 }),
  ...[-0.225, -0.075, 0.075, 0.225].map((z, i) => [
    tube('chrome', [[0, 0, z], [0.1, 0.02, z], [0.17, 0.12, z - 0.01], [0.23, 0.36 + i * 0.03, z - 0.05]], 0.047,
      { sides: 9 }),
    rod('copper', [0.054, 0.054, 0.05, 'y', 10], [0.186, 0.17, z - 0.02], { turn: [0, 0, -0.24] }),
    rod('seam', [0.036, 0.036, 0.012, 'y', 9], [0.234, 0.375 + i * 0.03, z - 0.052], { turn: [0, 0, -0.24] })]),
  row(5, [0, 0, 0.13], rod('steel', [0.017, 0.017, 0.03, 'x', 6], [0.03, 0.03, 0])),
];

export const NOSE_PARTS = [
  { name: 'grille', shape: GRILLE, car: { p: [0, 1.86, 2.26] },
    bone: 'chest', bot: { p: [0, -0.02, 0.62], r: [-0.12, 0, 0] }, delay: 0.04 },
  { name: 'bonnet', mirror: true, shape: BONNET, car: { p: [0, 2.12, 1.4] },
    bone: 'chest', bot: { p: [0.5, 0.18, 0.3], r: [UP - 0.2, 0.62, 0] }, delay: 0.02 },
  { name: 'flare', mirror: true, shape: FLARE, car: { p: [1.02, 1.84, 1.55] },
    bone: 'calf', bot: { p: [0.16, -0.42, 0.28], r: [UP + 0.08, 0, 0] }, delay: 0.16 },
  { name: 'blower', shape: BLOWER, car: { p: [0, 2.42, 1.42] },
    bone: 'chest', bot: { p: [0, -0.62, 0.5], r: [0.25, 0, 0] }, delay: 0.08 },
  { name: 'zoomies', mirror: true, shape: ZOOMIES, car: { p: [0.4, 2.28, 1.36] },
    bone: 'chest', bot: { p: [0.42, 0.78, -0.3], r: [-0.3, -0.35, 0] }, delay: 0.12 },
];
