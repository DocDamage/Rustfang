// The sidecar's shell: a bullet-shaped shark that splits into shoulders, thighs and coat-tails. Same format as
// hellblock/front.js, placed from the sidecar's own centre line.
import { box, lathe, loft, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { handed, shell } from './shell.js';

const UP = Math.PI / 2;

/** Half a cross section of the hull, `w` metres from the middle to the flank. */
const half = (w, low, high) => {
  const at = (k) => low + (high - low) * k;
  return [[0, low], [w * 0.62, low + 0.008], [w * 0.93, at(0.24)], [w, at(0.5)], [w * 0.95, at(0.76)],
    [w * 0.68, at(0.95)],
    [0, high]];
};

const NOSE_LINES = [[-0.38, 0.315, -0.28, 0.255], [-0.1, 0.268, -0.262, 0.235], [0.12, 0.2, -0.21, 0.195],
  [0.27, 0.122, -0.135, 0.14], [0.36, 0.055, -0.065, 0.085], [0.4, 0.016, -0.018, 0.042]];

const NOSE = [
  loft('body', NOSE_LINES.map(([z, w, low, high]) => [z, half(w, low, high)]), [0, 0, 0], { decal: 'sawtoothGrin' }),
  // Pale belly, spine stripe and the joint between the halves.
  loft('belly', NOSE_LINES.slice(0, 5).map(([z, w, low]) => (
    [z, [[0, low - 0.012], [w * 0.64, low - 0.004], [w * 0.78, low + 0.05], [0, low + 0.05]]]))),
  loft('stripe', NOSE_LINES.map(([z, w, , high]) => (
    [z, [[0, high - 0.02], [w * 0.2, high - 0.02], [w * 0.17, high + 0.006], [0, high + 0.01]]]))),
  ...[-0.3, -0.18, -0.05, 0.07].map((z) => rod('steel', [0.01, 0.01, 0.016, 'y', 6], [0.09 - Math.max(0, z) * 0.3,
    0.252 - (z + 0.38) * 0.09, z])),
  // Bulkhead behind: ribs, a lightening hole and studs. It faces backward on the robot's shoulder.
  loft('dark', [[-0.4, half(0.27, -0.235, 0.215)], [-0.36, half(0.27, -0.235, 0.215)]]),
  lathe('steel', [[0.07, 0.02], [0.1, 0.02], [0.105, 0], [0.07, 0]], 'z', [0.13, 0.0, -0.4],
    { sides: 16, turn: [0, Math.PI, 0] }),
  rod('seam', [0.07, 0.07, 0.01, 'z', 14], [0.13, 0, -0.402]),
  row(2, [0, 0.3, 0], box('iron', [0.2, 0.026, 0.03], [0.12, 0, -0.41])),
  ...[[0.04, 0.17], [0.2, 0.11], [0.04, -0.19], [0.2, -0.11]].map(([x, y]) => (
    rod('chrome', [0.013, 0.013, 0.02, 'z', 6], [x, y, -0.41]))),
  // Inside face: stringers and a wiring run.
  box('dark', [0.02, 0.38, 0.5], [-0.008, -0.01, -0.1]),
  row(4, [0, 0, 0.12], box('iron', [0.03, 0.36, 0.024], [-0.012, -0.01, -0.12])),
  box('steel', [0.036, 0.03, 0.56], [-0.012, 0.06, -0.06]),
  tube('cable', [[-0.02, -0.1, -0.34], [-0.035, -0.06, -0.1], [-0.02, -0.02, 0.2]], 0.012, { sides: 5 }),
];

const FLANK_LINE = [[0, -0.28], [0.2, -0.272], [0.306, -0.16], [0.33, -0.01], [0.314, 0.145], [0.25, 0.236]];
const wide = (k) => FLANK_LINE.map(([x, y]) => [x * k, y]);

const FLANK = [
  shell('body', [[-0.42, wide(0.985), [0, 0.02]], [0.0, wide(1), [0, 0.02]], [0.42, wide(0.955), [0, 0.02]]], 0.028),
  // Scuttle over the footwell.
  loft('body', [[0.1, [[0, 0.225], [0.235, 0.205], [0.25, 0.236], [0.17, 0.275], [0, 0.295]]],
    [0.42, [[0, 0.22], [0.215, 0.2], [0.238, 0.236], [0.15, 0.25], [0, 0.258]]]]),
  loft('stripe', [[0.11, [[0, 0.28], [0.066, 0.28], [0.06, 0.298], [0, 0.302]]],
    [0.42, [[0, 0.246], [0.062, 0.246], [0.055, 0.263], [0, 0.266]]]]),
  // Ribs and quilted lining inside.
  row(5, [0, 0, 0.18], box('iron', [0.03, 0.36, 0.03], [0.28, -0.03, 0])),
  box('hide', [0.02, 0.3, 0.76], [0.262, 0.0, 0]), box('iron', [0.18, 0.03, 0.8], [0.13, -0.24, 0]),
  // Racing number, trim and stickers.
  rod('body', [0.125, 0.125, 0.03, 'x', 26], [0.322, 0.03, 0.2], { decal: 'sawtoothNumber' }),
  box('body', [0.016, 0.085, 0.8], [0.306, -0.17, 0], { decal: 'sawtoothTrim', cut: 0, turn: [0, 0, 0.55] }),
  box('body', [0.03, 0.2, 0.2], [0.316, 0.03, -0.1], { decal: 'sawtoothStickers', cut: 0 }),
  // Hatch, latch, step and rivets.
  box('shade', [0.02, 0.14, 0.12], [0.316, 0.04, -0.3], { cut: 0.004 }),
  row(3, [0, 0.036, 0], box('seam', [0.026, 0.014, 0.08], [0.317, 0.04, -0.3], { cut: 0 })),
  box('chrome', [0.03, 0.024, 0.05], [0.32, 0.135, -0.3]),
  row(9, [0, 0, 0.09], rod('steel', [0.009, 0.009, 0.016, 'x', 6], [0.318, 0.158, 0])),
  ...[-0.395, 0.395].flatMap((z) => row(4, [0, 0.085, 0],
    rod('steel', [0.01, 0.01, 0.018, 'x', 6], [0.316, -0.01, z]))),
  box('chrome', [0.022, 0.02, 0.82], [0.29, 0.196, 0], { turn: [0, 0, 0.6], cut: 0.004 }),
];

const TAIL_LINES = [[-0.38, 0.05, -0.02, 0.08], [-0.3, 0.13, -0.1, 0.145], [-0.14, 0.225, -0.19, 0.205],
  [0.1, 0.298, -0.255, 0.25],
  [0.36, 0.322, -0.28, 0.27]];

const TAIL = [
  loft('body', TAIL_LINES.map(([z, w, low, high]) => [z, half(w, low, high)])),
  loft('belly', TAIL_LINES.map(([z, w, low]) => (
    [z, [[0, low - 0.012], [w * 0.64, low - 0.004], [w * 0.8, low + 0.05], [0, low + 0.05]]]))),
  loft('stripe', TAIL_LINES.map(([z, w, , high]) => (
    [z, [[0, high - 0.02], [w * 0.2, high - 0.02], [w * 0.17, high + 0.006], [0, high + 0.01]]]))),
  // Gill louvres that breathe for the rockets.
  ...[0, 1, 2, 3].map((i) => box('seam', [0.03, 0.2 - i * 0.02, 0.022], [0.306 - i * 0.017, 0.0, 0.2 - i * 0.062],
    { cut: 0, turn: [0.2, 0.2, 0] })),
  ...[0, 1, 2, 3].map((i) => box('shade', [0.04, 0.21 - i * 0.02, 0.014], [0.314 - i * 0.017, 0.0, 0.222 - i * 0.062],
    { cut: 0.004, turn: [0.2, 0.5, 0] })),
  box('body', [0.02, 0.07, 0.4], [0.278, -0.17, 0.17], { decal: 'sawtoothTrim', cut: 0, turn: [0, 0.16, 0.5] }),
  lathe('amber', [[0, 0.03], [0.03, 0.024], [0.04, 0], [0, 0]], 'z', [0.13, 0.07, -0.27],
    { sides: 12, glow: true, turn: [0, Math.PI - 0.7, 0] }),
  lathe('chrome', [[0.034, 0.02], [0.048, 0.016], [0.052, -0.01], [0.034, -0.01]], 'z', [0.13, 0.07, -0.27],
    { sides: 14, turn: [0, Math.PI - 0.7, 0] }),
  // Deck strap and bolts, then the bulkhead that shows on the robot.
  box('steel', [0.2, 0.012, 0.04], [0.11, 0.262, 0.24], { turn: [0, 0, -0.1] }),
  row(2, [0.12, 0, 0], rod('chrome', [0.012, 0.012, 0.02, 'y', 6], [0.11, 0.268, 0.24])),
  loft('dark', [[0.34, half(0.27, -0.235, 0.22)], [0.375, half(0.27, -0.235, 0.22)]]),
  row(3, [0, 0.14, 0], box('iron', [0.2, 0.03, 0.03], [0.12, -0.01, 0.38])),
  row(3, [0.07, 0, 0], box('steel', [0.02, 0.36, 0.02], [0.12, -0.01, 0.378])),
  box('dark', [0.02, 0.3, 0.44], [-0.008, 0.0, 0.1]),
  row(3, [0, 0, 0.14], box('iron', [0.03, 0.28, 0.024], [-0.012, 0, 0.1])),
];

/** A shark fin `thick` metres through, standing on +Y and swept toward -Z. */
const DORSAL = [
  plate('body', [[0.2, 0], [0.14, 0.12], [0.03, 0.24], [-0.12, 0.33], [-0.16, 0.325], [-0.13, 0.22], [-0.14, 0.1],
    [-0.18, 0]],
    [0.05, 0.016, 'x']),
  plate('stripe', [[0.17, 0.085], [0.148, 0.12], [-0.128, 0.12], [-0.13, 0.085]], [0.056, 0.004, 'x']),
  // Bitten trailing edge, base flange and bolts.
  ...[0.06, 0.15, 0.225].map((y, i) => box('iron', [0.054, 0.05, 0.03], [0, y, -0.145 + i * 0.006], { cut: 0.01 })),
  box('steel', [0.11, 0.02, 0.4], [0, 0.0, 0.01], { cut: 0.006 }),
  twin(row(4, [0, 0, 0.1], rod('chrome', [0.011, 0.011, 0.02, 'y', 6], [0.043, 0.014, 0.01])),
    tube('chrome', [[0.02, 0.02, 0.196], [0.02, 0.12, 0.14], [0.02, 0.24, 0.03], [0.02, 0.325, -0.11]], 0.008,
      { sides: 5 })),
];

const CAUDAL = [
  plate('body', [[0.12, 0.05], [0.0, 0.1], [-0.18, 0.4], [-0.22, 0.4], [-0.16, 0.12], [-0.12, 0.0], [-0.15, -0.1],
    [-0.19, -0.24], [-0.15, -0.25], [0.0, -0.09], [0.12, -0.05]], [0.05, 0.016, 'x']),
  plate('stripe', [[-0.15, 0.3], [-0.115, 0.3], [-0.05, 0.19], [-0.17, 0.19]], [0.056, 0.004, 'x']),
  lathe('steel', [[0, 0.1], [0.045, 0.1], [0.06, 0.06], [0.055, -0.04], [0.03, -0.09], [0, -0.09]], 'z', [0, 0, 0.09],
    { sides: 12 }),
  twin(row(3, [0, -0.07, 0.03], rod('chrome', [0.01, 0.01, 0.02, 'x', 6], [0.026, 0.08, -0.04])),
    tube('chrome', [[0.022, 0.1, 0.0], [0.022, 0.25, -0.1], [0.022, 0.39, -0.19]], 0.007, { sides: 5 }),
    box('shade', [0.012, 0.03, 0.12], [0.026, -0.0, -0.04], { cut: 0.003 })),
];

const PECTORAL = [
  plate('body', [[-0.02, 0.15], [0.1, 0.1], [0.25, -0.12], [0.265, -0.2], [0.2, -0.17], [0.08, -0.1], [-0.02, -0.12]],
    [0.036, 0.012, 'y']),
  plate('stripe', [[0.17, 0.0], [0.2, -0.045], [0.17, -0.15], [0.12, -0.125]], [0.042, 0.003, 'y']),
  box('steel', [0.03, 0.09, 0.26], [-0.01, 0, 0.015], { cut: 0.008 }),
  row(3, [0, 0, 0.09], rod('chrome', [0.012, 0.012, 0.03, 'x', 6], [0.006, 0.03, 0.015])),
  tube('chrome', [[0.0, 0, 0.15], [0.1, 0, 0.104], [0.19, 0, -0.03], [0.26, 0, -0.19]], 0.01, { sides: 5 }),
];

const COAMING = [
  tube('leather', [[0.2, 0.02, 0.27], [0.25, 0.0, 0.14], [0.255, 0.0, -0.05], [0.2, 0.0, -0.22], [0, 0.0, -0.29],
    [-0.2, 0.0, -0.22], [-0.255, 0.0, -0.05], [-0.25, 0.0, 0.14], [-0.2, 0.02, 0.27]], 0.04, { sides: 8 }),
  tube('chrome', [[0.25, -0.04, 0.2], [0.29, -0.035, -0.05], [0.22, -0.035, -0.25], [0, -0.035, -0.325],
    [-0.22, -0.035, -0.25], [-0.29, -0.035, -0.05], [-0.25, -0.04, 0.2]], 0.014, { sides: 5 }),
  // Lacing over the roll.
  twin(...[[0.257, 0.09], [0.254, -0.05]].map(([x, z]) => ring('belly', [0.041, 0.006, 'z', 10], [x, 0, z]))),
  row(3, [0.1, 0, 0], ring('belly', [0.041, 0.006, 'x', 10], [0, 0, -0.283])),
  twin(rod('chrome', [0.02, 0.02, 0.05, 'y', 8], [0.2, -0.03, 0.27])),
];

export const SIDECAR_PARTS = [
  ...handed({ name: 'nose', shape: NOSE, car: { p: [0, 0.54, 0.8] },
    bone: 'upperArm', bot: { p: [0.14, -0.06, 0.02], r: [0.35, 0.3, -0.12] }, delay: 0.06 },
  { sawtoothGrin: 'sawtoothGrinBack' }),
  { name: 'flank', mirror: true, shape: FLANK, car: { p: [0, 0.54, 0] },
    bone: 'thigh', bot: { p: [-0.05, -0.46, -0.09], r: [UP, 0, 1.05] }, delay: 0.16 },
  { name: 'tail', mirror: true, shape: TAIL, car: { p: [0, 0.54, -0.78] },
    bone: 'pelvis', bot: { p: [0.2, -0.24, -0.12], r: [-UP + 0.25, 0, 0.2] }, delay: 0.12 },
  { name: 'dorsalFin', shape: DORSAL, car: { p: [0, 0.78, -0.88] },
    bone: 'head', bot: { p: [0, 0.52, -0.06], r: [-0.16, 0, 0] }, delay: 0.16 },
  { name: 'tailFin', shape: CAUDAL, car: { p: [0, 0.57, -1.24] }, sway: 0.35,
    bone: 'pelvis', bot: { p: [0, -0.45, -0.38], r: [0.5, 0, 0] }, delay: 0.2 },
  { name: 'pectoral', mirror: true, shape: PECTORAL, car: { p: [0.31, 0.42, 0.4], r: [0, 0, -0.18] },
    bone: 'upperArm', bot: { p: [0.07, -0.72, -0.05], r: [UP, 0, 0.6] }, delay: 0.12 },
  { name: 'coaming', shape: COAMING, car: { p: [0, 0.82, -0.12] },
    bone: 'chest', bot: { p: [0, 0.5, 0.02], r: [0.2, 0, 0] }, delay: 0.06 },
];
