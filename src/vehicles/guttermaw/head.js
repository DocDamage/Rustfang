// The snout that becomes a mouth: grinder teeth, underbite, mean little lamps, mirrors for ears.
// Same format as trunk.js.
// The mouth opens along +Z with its top towards +Y, so on the vehicle it is turned to face the road.
import { box, lathe, loft, orbit, ring, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;
const TURN = Math.PI * 2;
const WIDE = 0.52;
const HIGH = 0.4;

/** How far the mouth's rim is from its middle, `a` radians round from the top. */
const rim = (a) => 1 / Math.hypot(Math.sin(a) / WIDE, Math.cos(a) / HIGH);

/** `count` pieces spread round part of the mouth. `make` gets the distance from the middle and the place in line. */
const round = (count, from, to, make) => Array.from({ length: count }, (_, i) => {
  const a = from + ((to - from) * i) / (count - 1);
  return [make(rim(a), i)].flat().map((piece) => ({ ...piece, spin: ['z', a] }));
}).flat();

const oval = (w, h, sides = 18) => Array.from({ length: sides }, (_, i) => (
  [Math.sin((i / sides) * TURN) * w, Math.cos((i / sides) * TURN) * h]));

/** A tooth pointing inwards and a little forwards. */
const tooth = (r, z, long, fat, lean) => lathe('chrome', [[0, long], [fat * 0.62, long * 0.45], [fat, 0], [0, 0]], 'y',
  [0, r, z], { turn: [Math.PI - lean, 0, 0], sides: 6 });

/** One jaw's worth of plating, lips and three rows of teeth. */
const jawRing = (from, to, color, plates) => [
  round(plates, from, to, (r) => [
    box(color, [0.27, 0.05, 0.36], [0, r + 0.02, 0.17], { turn: [-0.2, 0, 0], cut: 0.014 }),
    box('dark', [0.25, 0.04, 0.34], [0, r - 0.03, 0.17], { turn: [-0.2, 0, 0], cut: 0 }),
    box('rubber', [0.29, 0.1, 0.08], [0, r + 0.05, 0.35], { turn: [-0.2, 0, 0], cut: 0.025 }),
    rod('steel', [0.016, 0.016, 0.03, 'y', 6], [0, r + 0.045, 0.06], { turn: [-0.2, 0, 0] }),
  ]),
  round(plates + 3, from + 0.08, to - 0.08, (r, i) => tooth(r + 0.02, 0.36, i % 3 === 1 ? 0.24 : 0.17, 0.05, 0.75)),
  round(plates + 2, from + 0.05, to - 0.05, (r) => tooth(r * 0.94, 0.25, 0.17, 0.042, 0.5)),
  round(plates, from + 0.1, to - 0.1, (r) => tooth(r * 0.86, 0.13, 0.16, 0.038, 0.3)),
];

const MAW = [
  // Throat casting from the round hose to the wide mouth.
  loft('body', [[-0.36, oval(0.27, 0.27)], [-0.26, oval(0.3, 0.29)], [-0.04, oval(WIDE * 0.9, HIGH * 0.94)],
    [0.02, oval(WIDE * 0.92, HIGH * 0.96)]]),
  loft('seam', [[0, oval(WIDE * 0.86, HIGH * 0.86)], [0.032, oval(WIDE * 0.86, HIGH * 0.86)]]),
  jawRing(-1.5, 1.5, 'body', 9),
  // Hazard paint over the top lip, as the council requires.
  round(3, -0.5, 0.5, (r) => box('hazard', [0.23, 0.02, 0.1], [0, r + 0.075, 0.22], { turn: [-0.2, 0, 0], cut: 0 })),
  // Ribs, bolts and grease lines along the snout.
  round(7, -1.35, 1.35, (r) => box('shade', [0.05, 0.05, 0.3], [0, r * 0.86, -0.13], { turn: [-0.42, 0, 0] })),
  rod('tank', [0.295, 0.295, 0.07, 'z', 20], [0, 0, -0.33]),
  orbit(10, 'z', rod('chrome', [0.015, 0.015, 0.03, 'z', 6], [0, 0.27, -0.285])),
  twin(tube('copper', [[0.16, 0.24, -0.34], [0.24, 0.33, -0.16], [0.3, 0.38, 0.02], [0.3, 0.42, 0.12]], 0.014),
    // Jaw hinges.
    rod('iron', [0.11, 0.11, 0.1, 'x', 14], [WIDE * 0.96, -0.1, -0.06]),
    lathe('chrome', [[0, 0.04], [0.05, 0.035], [0.08, 0], [0, 0]], 'x', [WIDE * 0.96 + 0.05, -0.1, -0.06])),
];

// Origin at the hinge, so opening the mouth is a plain turn. It flaps a little as he runs.
const HINGE = [0, 0.1, 0.06];
/** Pieces laid out round the mouth turn about the part's origin, so their shift is turned back beforehand. */
const fromHinge = (piece) => {
  const a = piece.spin?.[1] ?? 0;
  const by = [HINGE[1] * Math.sin(a), HINGE[1] * Math.cos(a), HINGE[2]];
  return { ...piece, at: piece.at.map((v, i) => v + by[i]) };
};

const JAW = [
  jawRing(Math.PI - 1.42, Math.PI + 1.42, 'shade', 8),
  round(5, Math.PI - 1.1, Math.PI + 1.1, (r) => box('steel', [0.06, 0.06, 0.3], [0, r * 0.88, -0.06],
    { turn: [-0.34, 0, 0] })),
  // Chin guard with a bull-bar and an underbite of tusks.
  loft('body', [[0.02, [[-0.3, -0.46], [0.3, -0.46], [0.36, -0.36], [-0.36, -0.36]]],
    [0.34, [[-0.28, -0.6], [0.28, -0.6], [0.34, -0.46], [-0.34, -0.46]]],
    [0.46, [[-0.2, -0.57], [0.2, -0.57], [0.27, -0.45], [-0.27, -0.45]]]]),
  row(4, [0.13, 0, 0], box('seam', [0.05, 0.09, 0.02], [0, -0.51, 0.452], { cut: 0, turn: [0.1, 0, 0] })),
  twin(lathe('bone', [[0, 0.34], [0.03, 0.22], [0.062, 0.08], [0.07, 0], [0, 0]], 'y', [0.3, -0.4, 0.4],
    { turn: [0.2, 0, -0.14], sides: 8 }),
  rod('iron', [0.1, 0.1, 0.08, 'x', 12], [WIDE * 0.86, -0.1, -0.06]),
  rod('iron', [0.032, 0.032, 0.26, 'z', 8], [0.45, -0.24, 0.02], { turn: [0.2, 0, 0] }),
  rod('chrome', [0.018, 0.018, 0.2, 'z', 8], [0.46, -0.28, 0.2], { turn: [0.2, 0, 0] })),
].flat(3).map(fromHinge);

// The mill at the back of the throat never stops.
const GULLET = [
  lathe('iron', [[0, 0.2], [0.05, 0.16], [0.13, 0.05], [0.3, 0.02], [0.3, -0.04], [0, -0.04]], 'z', [0, 0, 0],
    { sides: 14 }),
  orbit(10, 'z', tooth(0.3, 0.02, 0.16, 0.04, 1.15)),
  orbit(7, 'z', tooth(0.19, 0.05, 0.13, 0.034, 1.3), 0.3),
  orbit(3, 'z', box('steel', [0.05, 0.2, 0.04], [0, 0.11, 0.1], { turn: [0.5, 0, 0.3], cut: 0.01 })),
];

// A skull-cap of plate over two small lamps set deep under slanted lids.
const BROW = [
  loft('body', [[-0.4, [[-0.24, -0.16], [0.24, -0.16], [0.18, 0.02], [-0.18, 0.02]]],
    [-0.08, [[-0.4, -0.16], [0.4, -0.16], [0.3, 0.13], [-0.3, 0.13]]],
    [0.12, [[-0.4, -0.14], [0.4, -0.14], [0.31, 0.11], [-0.31, 0.11]]]]),
  box('seam', [0.72, 0.19, 0.06], [0, -0.04, 0.115], { cut: 0 }),
  // Broken nose between the eyes.
  box('shade', [0.12, 0.24, 0.12], [0, -0.05, 0.16], { taper: [0.5, 0.7, -0.02], cut: 0.02 }),
  twin(
    box('eye', [0.22, 0.12, 0.04], [0.21, -0.03, 0.175], { glow: true, turn: [-0.2, 0, 0.34], cut: 0.016 }),
    box('seam', [0.036, 0.1, 0.03], [0.185, -0.045, 0.192], { cut: 0, turn: [-0.2, 0, 0.34] }),
    box('body', [0.42, 0.09, 0.2], [0.21, 0.085, 0.12], { turn: [0.1, 0, 0.36], cut: 0.028 }),
    box('shade', [0.4, 0.03, 0.17], [0.205, 0.035, 0.125], { turn: [0.1, 0, 0.36], cut: 0.008 }),
    box('steel', [0.36, 0.045, 0.07], [0.21, -0.145, 0.15], { turn: [0, 0, 0.2], cut: 0.012 }),
    lathe('iron', [[0, 0.06], [0.06, 0.06], [0.075, 0.02], [0.075, -0.05], [0, -0.05]], 'x', [0.4, -0.04, 0.02],
      { sides: 12 }),
    row(3, [0, 0, 0.1], rod('steel', [0.015, 0.015, 0.03, 'y', 6], [0.17, 0.115, -0.12], { turn: [-0.2, 0, 0] })),
    tube('rubber', [[0.36, -0.1, -0.02], [0.42, -0.18, -0.12], [0.34, -0.2, -0.3]], 0.024),
  ),
  box('hazard', [0.12, 0.02, 0.34], [0, 0.118, -0.12], { cut: 0, turn: [-0.2, 0, 0] }),
  tube('cable', [[0.1, 0.02, -0.34], [0.06, 0.14, -0.26], [0, 0.15, -0.1]], 0.012, { sides: 5 }),
];

// Big truck mirrors on bent arms: a dog's ears once he stands up.
const MIRROR = [
  loft('body', [[-0.05, [[-0.09, -0.2], [0.09, -0.2], [0.1, 0.12], [0.06, 0.2], [-0.06, 0.2], [-0.1, 0.12]]],
    [0.05, [[-0.075, -0.18], [0.075, -0.18], [0.085, 0.1], [0.05, 0.17], [-0.05, 0.17], [-0.085, 0.1]]]]),
  box('chrome', [0.15, 0.24, 0.012], [0, 0.0, -0.056], { cut: 0.003 }),
  box('glass', [0.13, 0.22, 0.012], [0, 0.0, -0.061], { cut: 0.002, decal: 'glare' }),
  box('chrome', [0.13, 0.09, 0.012], [0, -0.145, -0.058], { cut: 0.003 }),
  box('amber', [0.09, 0.03, 0.02], [0, 0.03, 0.058], { glow: true }),
  row(3, [0, 0.03, 0], box('shade', [0.1, 0.012, 0.016], [0, -0.09, 0.052], { cut: 0 })),
  tube('iron', [[-0.02, 0.15, 0.03], [-0.16, 0.18, 0.02], [-0.24, 0.02, -0.02], [-0.26, -0.26, -0.06]], 0.02,
    { sides: 6 }),
  tube('iron', [[-0.02, -0.16, 0.02], [-0.14, -0.2, 0.0], [-0.24, -0.2, -0.03]], 0.016, { sides: 6 }),
  box('iron', [0.07, 0.1, 0.09], [-0.26, -0.24, -0.05]),
];

// The warning beacon on its bent stalk. On the robot it dangles in front of the teeth like bait.
const LURE = [
  tube('iron', [[0, -0.04, 0], [0, 0.24, 0.08], [0, 0.36, 0.42], [0, 0.26, 0.8], [0, 0.14, 0.92]], 0.03, { sides: 8 }),
  tube('cable', [[0.03, 0, -0.02], [0.05, 0.22, 0.14], [-0.04, 0.4, 0.42], [0.05, 0.27, 0.76], [0, 0.16, 0.9]], 0.012,
    { sides: 5 }),
  ...[[0.24, 0.08], [0.36, 0.42], [0.26, 0.8]].map(([y, z]) => ring('steel', [0.034, 0.01, 'z', 8], [0, y, z])),
  rod('iron', [0.075, 0.09, 0.07, 'y', 12], [0, 0.0, 0]),
  // Lamp, cage and cap.
  rod('tank', [0.06, 0.115, 0.07, 'y', 14], [0, 0.1, 0.93]),
  rod('chrome', [0.12, 0.12, 0.02, 'y', 16], [0, 0.06, 0.93]),
  lathe('amber', [[0, -0.02], [0.05, -0.01], [0.09, 0.04], [0.1, 0.16], [0, 0.16]], 'y', [0, -0.11, 0.93],
    { glow: true, sides: 12 }),
  orbit(4, 'y', box('iron', [0.014, 0.2, 0.014], [0, 0, 0], { cut: 0 })).map(({ spin, ...bar }) => (
    { ...bar, at: [Math.sin(spin[1] + 0.5) * 0.11, -0.04, 0.93 + Math.cos(spin[1] + 0.5) * 0.11] })),
  ring('iron', [0.075, 0.009, 'y', 12], [0, -0.14, 0.93]),
];

export const HEAD_PARTS = [
  { name: 'maw', shape: MAW, car: { p: [0, 0.535, 2.4], r: [UP, 0, 0] },
    bone: 'head', bot: { p: [0, 0.05, 0.36] }, delay: 0.02 },
  { name: 'gullet', shape: GULLET, whirl: ['z', 0.9], car: { p: [0, 0.495, 2.4], r: [UP, 0, 0] },
    bone: 'head', bot: { p: [0, 0.03, 0.41] }, delay: 0.03 },
  { name: 'jaw', sway: 0.2, gapes: 0.5, shape: JAW, car: { p: [0, 0.595, 2.3], r: [UP, 0, 0] },
    bone: 'head', bot: { p: [0, -0.05, 0.3], r: [0.42, 0, 0] }, delay: 0 },
  { name: 'brow', shape: BROW, car: { p: [0, 0.81, 2.74], r: [0.1, 0, 0] },
    bone: 'head', bot: { p: [0, 0.62, 0.6], r: [0, 0, 0] }, delay: 0.04 },
  { name: 'mirror', mirror: true, shape: MIRROR, car: { p: [1.2, 1.42, 1.88] },
    bone: 'head', bot: { p: [0.6, 0.86, 0.36], r: [-0.2, 0.3, -0.4] }, delay: 0.1 },
  { name: 'lure', sway: 0.22, shape: LURE, car: { p: [-0.62, 1.86, 0.92] },
    bone: 'head', bot: { p: [0, 0.72, 0.42], r: [-0.42, 0, 0] }, delay: 0.08 },
];
