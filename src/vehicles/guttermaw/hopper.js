// The filth tank: two fat halves with portholes, a tipping lid, the heap under it and the stink pipes.
// Same format as trunk.js.
import { box, lathe, loft, orbit, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

// One half of the tank end on, from the middle of the vehicle outwards: [x, y].
const SIDE = [[0.24, -0.55], [0.42, -0.4], [0.5, -0.12], [0.5, 0.16], [0.42, 0.38], [0.24, 0.5]];
const shell = (k, low = -0.55, high = 0.53) => {
  const bend = SIDE.map(([x, y]) => [-0.5 + (x + 0.5) * k, y * k]);
  return [[-0.5, low * k], ...bend, [-0.5, high * k]];
};

const hoop = (z, color, grow = 1.025) => (
  plate(color, shell(grow), [0.055, 0.012, 'z'], [0, 0, z]));

/** A riveted repair plate lying on one of the two sloping sides. */
const patch = (color, [x, y, z], [high, long], lean) => {
  const [across, along] = [Math.cos(lean), Math.sin(lean)];
  const out = (up) => [x - along * up + across * 0.012, y + across * up + along * 0.012];
  return [
    box(color, [0.022, high, long], [x, y, z], { turn: [0, 0, lean], cut: 0 }),
    ...[-1, 1].flatMap((side) => row(4, [0, 0, (long - 0.06) / 3], rod('steel', [0.012, 0.012, 0.016, 'x', 6],
      [...out(side * (high / 2 - 0.025)), z], { turn: [0, 0, lean] }))),
  ];
};

const HOPPER = [
  loft('body', [[-0.76, shell(1)], [0.76, shell(1)]]),
  ...[-1, 1].map((s) => loft('tank', [[0.74 * s, shell(0.985)], [0.77 * s, shell(0.985)], [0.84 * s, shell(0.8)]])),
  // Painted belly, hoops, and a hazard line between the two.
  loft('tank', [[-0.735, shell(1.012).map(([x, y]) => [x, Math.min(y, -0.2)])],
    [0.735, shell(1.012).map(([x, y]) => [x, Math.min(y, -0.2)])]]),
  box('hazard', [0.02, 0.06, 1.42], [0.503, -0.2, 0], { cut: 0 }),
  hoop(-0.7, 'shade'), hoop(-0.02, 'shade'), hoop(0.7, 'shade'),
  // Every hole he has ever had, covered in whatever was lying about.
  patch('tank', [0.462, 0.272, 0.36], [0.19, 0.46], 0.35), patch('shade', [0.462, 0.272, -0.42], [0.17, 0.3], 0.35),
  patch('steel', [0.334, 0.444, -0.36], [0.16, 0.42], 0.98), patch('shade', [0.334, 0.444, 0.26], [0.15, 0.32], 0.98),
  // Lettering panel, held on with six bolts.
  box('body', [0.03, 0.36, 0.9], [0.505, 0.0, -0.29], { decal: 'guttermawFilth', cut: 0.004 }),
  twin(row(3, [0, 0, 0.42], rod('steel', [0.014, 0.014, 0.02, 'x', 6], [0.522, 0.0, 0]))).slice(0, 3).map((bolt) => (
    { ...bolt, at: [0.522, 0.155, bolt.at[2] - 0.29] })),
  // Porthole: you can see what he ate.
  lathe('chrome', [[0.2, -0.04], [0.27, -0.03], [0.28, 0.03], [0.24, 0.06], [0.2, 0.05]], 'x', [0.49, 0.0, 0.45],
    { sides: 22 }),
  rod('slop', [0.215, 0.215, 0.05, 'x', 20], [0.495, 0.0, 0.45], { decal: 'guttermawRubbish' }),
  Array.from({ length: 8 }, (_, i) => rod('steel', [0.016, 0.016, 0.03, 'x', 6],
    [0.535, Math.sin((i * UP) / 2) * 0.255, 0.45 + Math.cos((i * UP) / 2) * 0.255])),
  box('chrome', [0.05, 0.1, 0.07], [0.53, 0.27, 0.45]), rod('iron', [0.02, 0.02, 0.14, 'z', 8], [0.55, 0.28, 0.45]),
  // Dribbles, drain cock and pipework along the belly.
  ...[[0.2, 0.2], [0.44, 0.14], [0.3, 0.26]].map(([z, long]) => box('slop', [0.012, long, 0.035],
    [0.507, -0.2 - long / 2, z], { taper: [1, 1.6, 0], cut: 0 })),
  tube('copper', [[0.4, -0.47, -0.66], [0.49, -0.34, -0.5], [0.5, -0.33, 0.1], [0.46, -0.42, 0.5]], 0.024),
  lathe('brass', [[0, 0.06], [0.06, 0.055], [0.06, 0.03], [0.03, 0.02], [0.03, -0.02], [0, -0.02]], 'x',
    [0.5, -0.33, -0.16], { sides: 12 }),
  // End plates with ribs and paint; the joint down the middle is a flanged, bolted seam.
  ...[-1, 1].flatMap((s) => [
    row(3, [0.27, 0, 0], box('murk', [0.05, 0.74, 0.05], [-0.13, -0.02, 0.84 * s], { cut: 0 })),
    box('hazard', [0.76, 0.09, 0.02], [-0.11, 0.17, 0.845 * s], { cut: 0 }),
    box('body', [0.7, 0.05, 0.05], [-0.11, 0.27, 0.835 * s], { cut: 0.012 }),
    // Inspection hatch with dogs round the rim, and a pipe that goes nowhere good.
    lathe('steel', [[0, 0.05], [0.09, 0.045], [0.15, 0.02], [0.17, 0.0], [0.17, -0.03], [0, -0.03]], 'z',
      [0, -0.15, 0.86 * s], { turn: s < 0 ? [Math.PI, 0, 0] : [0, 0, 0], sides: 14 }),
    box('body', [0.22, 0.04, 0.03], [0, -0.15, 0.92 * s], { turn: [0, 0, 0.5], cut: 0.008 }),
    tube('copper', [[-0.4, -0.42, 0.84 * s], [-0.3, -0.36, 0.88 * s], [0.24, -0.36, 0.88 * s], [0.34, -0.24, 0.82 * s]],
      0.024),
  ]),
  box('iron', [0.05, 1.0, 1.5], [-0.49, 0, 0], { cut: 0.012 }),
  row(6, [0, 0, 0.26], rod('steel', [0.018, 0.018, 0.07, 'x', 6], [-0.44, 0.55, 0])),
  // Rungs up the front for whoever has to climb in.
  tube('steel', [[0.44, 0.42, 0.62], [0.53, 0.44, 0.62], [0.55, 0.3, 0.62], [0.52, 0.22, 0.62]], 0.014, { sides: 5 }),
];

const LID = [
  loft('tank', [[-0.52, [[-0.5, -0.03], [0.5, -0.03], [0.42, 0.05], [-0.42, 0.05]]],
    [-0.42, [[-0.52, -0.04], [0.52, -0.04], [0.44, 0.1], [-0.44, 0.1]]],
    [0.42, [[-0.52, -0.04], [0.52, -0.04], [0.44, 0.1], [-0.44, 0.1]]],
    [0.52, [[-0.5, -0.03], [0.5, -0.03], [0.42, 0.05], [-0.42, 0.05]]]]),
  twin(box('shade', [0.06, 0.05, 0.92], [0.34, 0.1, 0]), box('hazard', [0.06, 0.03, 0.98], [0.47, 0.02, 0],
    { turn: [0, 0, -0.5], cut: 0.004 }),
    // Hinges, latch and lifting rams.
    rod('iron', [0.035, 0.035, 0.14, 'x', 10], [0.3, 0.0, 0.54]),
    box('steel', [0.1, 0.05, 0.12], [0.3, 0.06, 0.47]),
    rod('iron', [0.035, 0.035, 0.3, 'y', 10], [0.4, -0.16, 0.34], { turn: [0.5, 0, 0] }),
    rod('chrome', [0.02, 0.02, 0.3, 'y', 8], [0.4, -0.06, 0.29], { turn: [0.5, 0, 0] })),
  row(3, [0, 0, 0.27], box('shade', [0.58, 0.04, 0.05], [0, 0.105, 0])),
  box('cream', [0.46, 0.02, 0.27], [0, 0.112, 0.13], { decal: 'guttermawSafety', cut: 0.003 }),
  tube('chrome', [[-0.16, 0.05, -0.5], [-0.15, 0.08, -0.58], [0.15, 0.08, -0.58], [0.16, 0.05, -0.5]], 0.018,
    { sides: 6 }),
  box('dark', [0.84, 0.05, 0.84], [0, -0.05, 0]),
  row(4, [0.2, 0, 0], box('iron', [0.05, 0.05, 0.8], [0, -0.08, 0])),
];

const lump = (color, x, y, z, r, squash = 0.75, turn = [0, 0, 0]) => (
  lathe(color, [[0, r * squash], [r * 0.6, r * squash * 0.8], [r, r * 0.1], [r * 0.9, -r * 0.4], [0, -r * 0.5]], 'y',
    [x, y, z], { sides: 9, turn }));

/** Knotted bin bags with things poking out between them. */
const HEAP = [
  lump('bag', -0.26, 0.02, 0.1, 0.27, 0.8, [0.2, 0.4, 0.1]), lump('bag', 0.22, 0.0, -0.16, 0.29, 0.8, [-0.2, 1, 0.2]),
  lump('slop', 0.0, 0.04, 0.24, 0.22, 0.7, [0, 0.8, -0.2]), lump('bag', -0.18, -0.03, -0.28, 0.25, 0.7),
  lump('straw', 0.3, -0.02, 0.2, 0.2, 0.8, [0.1, 0, -0.3]),
  ...[[-0.24, 0.23, 0.13], [0.18, 0.23, -0.2]].map(([x, y, z]) => lathe('bag', [[0, 0.09], [0.05, 0.08], [0.02, 0.02],
    [0.05, -0.03], [0, -0.03]], 'y', [x, y, z], { sides: 7, turn: [0.2, 0, -0.2] })),
  // Tin with its lid up, a bottle, a banana skin, a tyre and a traffic cone's tip.
  lathe('chrome', [[0, 0.1], [0.07, 0.1], [0.075, 0.08], [0.07, 0.06], [0.07, -0.1], [0, -0.1]], 'y', [0.02, 0.2, 0.08],
    { sides: 12, turn: [0.7, 0, 0.5] }),
  lathe('slop', [[0, 0.24], [0.022, 0.24], [0.022, 0.13], [0.06, 0.06], [0.06, -0.12], [0, -0.12]], 'y',
    [0.36, 0.16, 0.02], { sides: 10, turn: [-0.4, 0, -0.7] }),
  ...[0, 1, 2, 3].map((i) => tube('amber', [[0, 0.02, 0], [Math.sin(i * UP) * 0.09, 0.05, Math.cos(i * UP) * 0.09],
    [Math.sin(i * UP) * 0.16, -0.03, Math.cos(i * UP) * 0.16]], 0.022, { sides: 5 })).map((peel) => (
    { ...peel, color: 'straw', at: [-0.06, 0.24, -0.12] })),
  lathe('rubber', [[0.1, 0.05], [0.21, 0.06], [0.24, 0], [0.21, -0.06], [0.1, -0.05]], 'y', [-0.36, 0.08, -0.2],
    { sides: 16, turn: [0.5, 0, 0.6] }),
  lathe('cream', [[0, 0.3], [0.025, 0.3], [0.12, 0], [0.12, -0.02], [0, -0.02]], 'y', [0.08, 0.08, -0.38],
    { sides: 12, turn: [-0.5, 0, -0.2] }),
  lathe('shade', [[0.05, 0.22], [0.083, 0.14], [0.08, 0.13]], 'y', [0.08, 0.08, -0.38], { sides: 12,
    turn: [-0.5, 0, -0.2] }),
];

const STINK = [
  rod('tank', [0.075, 0.075, 0.74, 'z', 14], [0, 0, -0.05]),
  // Slotted heat guard.
  ...orbit(6, 'z', box('steel', [0.07, 0.014, 0.44], [0, 0.105, -0.04], { cut: 0.004 })),
  ring('hazard', [0.105, 0.02, 'z', 14], [0, 0, 0.19]), ring('steel', [0.105, 0.016, 'z', 14], [0, 0, -0.27]),
  // Bent tip under a flapper cap.
  tube('chrome', [[0, 0, 0.3], [0, 0, 0.42], [0, 0.05, 0.5], [0, 0.13, 0.56]], 0.07, { sides: 12 }),
  rod('seam', [0.055, 0.055, 0.02, 'z', 12], [0, 0.135, 0.565], { turn: [-0.93, 0, 0] }),
  box('iron', [0.15, 0.02, 0.17], [0, 0.18, 0.62], { turn: [-0.35, 0, 0], cut: 0.004 }),
  rod('iron', [0.018, 0.018, 0.17, 'x', 8], [0, 0.14, 0.67]),
  box('iron', [0.05, 0.18, 0.08], [0, -0.13, -0.24]), box('iron', [0.05, 0.18, 0.08], [0, -0.13, 0.14]),
  lathe('iron', [[0, -0.36], [0.12, -0.36], [0.12, -0.42], [0, -0.42]], 'z', [0, 0, 0], { sides: 8 }),
  orbit(4, 'z', rod('chrome', [0.016, 0.016, 0.03, 'z', 6], [0, 0.095, -0.35]), 0.4),
];

export const HOPPER_PARTS = [
  { name: 'hopper', mirror: true, shape: HOPPER, car: { p: [0.5, 1.44, -0.24] },
    bone: 'chest', bot: { p: [0.5, 0.08, -0.82], r: [-1.3, 0, 0] }, delay: 0.1 },
  { name: 'lid', shape: LID, car: { p: [0, 2.12, -0.28], r: [0.2, 0, 0] },
    bone: 'chest', bot: { p: [-0.22, -0.02, -1.56], r: [-1.3 + 0.35, 0, 0.05] }, delay: 0.14 },
  { name: 'heap', shape: HEAP, car: { p: [0, 2.03, -0.5] },
    bone: 'chest', bot: { p: [-0.24, -0.18, -1.42], r: [-1.3, 0, 0.1] }, delay: 0.16 },
  { name: 'stink', mirror: true, shape: STINK, car: { p: [0.72, 1.92, -1.28], r: [-UP, 0, 0] },
    bone: 'chest', bot: { p: [0.7, 0.5, -1.5], r: [-2.35, -0.25, 0] }, delay: 0.18 },
];
