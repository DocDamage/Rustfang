// The ribbed vacuum trunk, roof to gutter on the vehicle, jaw to hump on the robot.
// Each part has a place on the vehicle and one on the robot: positions are [x, y, z] with +X to the driver's left,
// +Y up and +Z forward; rotations are XYZ radians. `mirror: true` also creates the matching right-hand part.
import { box, lathe, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;
const WIDE = 0.27;
const BEND = 0.6; // how tightly the elbow turns

/** A length of concertina hose along Z: fat ribs round a dark core that shows between them. */
const bellows = (from, to, count, radius = WIDE) => {
  const step = (to - from) / count;
  const folds = Array.from({ length: count }, (_, i) => {
    const z = to - i * step;
    return [[radius * 0.87, z], [radius, z - step * 0.26], [radius, z - step * 0.74]];
  }).flat();
  return [
    lathe('duct', [[0, to], ...folds, [radius * 0.87, from], [0, from]], 'z', [0, 0, 0], { sides: 16 }),
    rod('seam', [radius * 0.915, radius * 0.915, to - from, 'z', 16], [0, 0, (from + to) / 2]),
  ];
};

/** A bolted clamp round the hose, lipped at both edges. */
const collar = (z, color = 'tank', radius = WIDE + 0.02) => [
  rod(color, [radius, radius, 0.075, 'z', 18], [0, 0, z]),
  ...[0.045, -0.045].map((edge) => rod('steel', [radius + 0.016, radius + 0.016, 0.02, 'z', 18], [0, 0, z + edge])),
  twin(box('iron', [0.07, 0.1, 0.07], [radius + 0.02, 0, z], { cut: 0.012 }),
    rod('chrome', [0.016, 0.016, 0.16, 'y', 6], [radius + 0.03, 0, z])),
];

const DROP = [
  bellows(-0.3, 0.3, 7), collar(-0.31, 'hazard'), collar(0.3),
  // Ram and hoses that lift the snout.
  rod('iron', [0.045, 0.045, 0.34, 'z', 10], [0.33, 0.05, -0.12]),
  rod('chrome', [0.024, 0.024, 0.36, 'z', 8], [0.33, 0.05, 0.18]),
  tube('rubber', [[-0.3, 0.06, -0.3], [-0.36, 0.1, 0], [-0.31, 0.06, 0.32]], 0.028),
  tube('cable', [[-0.28, 0.13, -0.3], [-0.33, 0.18, 0.02], [-0.28, 0.13, 0.32]], 0.016),
];

// The elbow turns from +Z to -Y about a point BEND below its start.
const ELBOW = [
  ...Array.from({ length: 11 }, (_, i) => {
    const a = ((i + 0.5) / 11) * UP;
    const at = [0, (Math.cos(a) - 1) * BEND, Math.sin(a) * BEND];
    return [lathe('duct', [[WIDE * 0.87, 0.05], [WIDE, 0.026], [WIDE, -0.026], [WIDE * 0.87, -0.05]], 'z', at,
      { turn: [a, 0, 0], sides: 16 }),
    rod('seam', [WIDE * 0.915, WIDE * 0.915, 0.12, 'z', 16], at, { turn: [a, 0, 0] })];
  }).flat(),
  // A bent rail with rungs keeps the hose from flopping over.
  twin(tube('steel', [0, 0.35, 0.7, 1].map((k) => [0.2, (Math.cos(k * UP) - 1) * BEND + Math.cos(k * UP) * 0.225,
    Math.sin(k * UP) * (BEND + 0.225)]), 0.02, { sides: 6 })),
  ...[0.18, 0.5, 0.82].map((k) => box('hazard', [0.46, 0.03, 0.1], [0, (Math.cos(k * UP) - 1) * BEND
    + Math.cos(k * UP) * 0.274, Math.sin(k * UP) * (BEND + 0.274)], { turn: [k * UP, 0, 0] })),
];

const ROOT = [
  bellows(-0.56, 0.52, 11), collar(-0.56), collar(0.52, 'hazard'),
  twin(row(2, [0, 0, 0.5], box('iron', [0.1, 0.3, 0.06], [0.24, -0.13, 0], { taper: [0.5, 1, 0] }))),
  // Hose bib and pressure gauge.
  rod('brass', [0.03, 0.03, 0.12, 'y', 8], [0.12, 0.27, 0.1]),
  lathe('chrome', [[0, 0.03], [0.07, 0.03], [0.08, 0], [0.08, -0.03], [0, -0.03]], 'y', [0.12, 0.35, 0.1]),
  rod('cream', [0.062, 0.062, 0.008, 'y', 14], [0.12, 0.382, 0.1]),
  box('seam', [0.008, 0.006, 0.07], [0.125, 0.388, 0.115], { cut: 0, turn: [0, 0.6, 0] }),
  tube('copper', [[0.12, 0.3, 0.1], [0.24, 0.24, 0.02], [0.27, 0.05, -0.1]], 0.014),
];

export const TRUNK_PARTS = [
  { name: 'trunkDrop', shape: DROP, car: { p: [0, 1.13, 2.4], r: [UP, 0, 0] },
    bone: 'chest', bot: { p: [0.4, 0.764, 0.072], r: [0.97, -0.3, 0] }, delay: 0.06 },
  { name: 'trunkBend', shape: ELBOW, car: { p: [0, 2.03, 1.8] },
    bone: 'chest', bot: { p: [0.5, 1.024, -0.963], r: [-0.8, 0, 0] }, delay: 0.09 },
  { name: 'trunkRoot', shape: ROOT, car: { p: [0, 2.03, 1.2] },
    bone: 'chest', bot: { p: [0.5, 0.562, -1.28], r: [-0.97, 0, 0] }, delay: 0.12 },
];
