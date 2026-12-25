// Everything behind the seat, which is where everybody else usually finds themselves: the gun, the smoke, the number
// plate and the sign.
import { band } from '../../parts/fittings.js';
import { box, lathe, loft, orbit, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { slab } from './shapes.js';

const UP = Math.PI / 2;

const SEAT = [
  loft('hide', [[-0.3, [[-0.16, 0.12], [0.16, 0.12], [0.17, 0.27], [0.08, 0.33], [-0.08, 0.33], [-0.17, 0.27]]],
    [-0.18, [[-0.18, -0.03], [0.18, -0.03], [0.19, 0.06], [0.1, 0.09], [-0.1, 0.09], [-0.19, 0.06]]],
    [0.12, [[-0.14, -0.03], [0.14, -0.03], [0.14, 0.03], [0.08, 0.055], [-0.08, 0.055], [-0.14, 0.03]]],
    [0.3, [[-0.05, -0.03], [0.05, -0.03], [0.05, 0.02], [0.03, 0.035], [-0.03, 0.035], [-0.05, 0.02]]]]),
  tube('shade', [[0.17, 0.26, -0.29], [0.192, 0.05, -0.17], [0.145, 0.02, 0.12], [0.05, 0.02, 0.3], [-0.05, 0.02, 0.3],
    [-0.145, 0.02, 0.12], [-0.192, 0.05, -0.17], [-0.17, 0.26, -0.29]], 0.012, { sides: 5 }),
  box('shade', [0.22, 0.1, 0.014], [0, 0.25, -0.225], { turn: [-0.5, 0, 0], cut: 0, decal: 'skidSeat' }),
  row(3, [0, 0, 0.09], box('seam', [0.2, 0.01, 0.01], [0, 0.056, 0.0], { cut: 0 })),
  box('gun', [0.26, 0.04, 0.5], [0, -0.05, -0.02], { taper: [0.8, 1, 0], cut: 0.01 }),
];

const hoop = (inner, outer, from, to, steps = 9) => {
  const at = (r, deg) => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r];
  const list = Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps);
  return [...list.map((deg) => at(outer, deg)), ...[...list].reverse().map((deg) => at(inner, deg))];
};

/** Mudguard, if mud were the thing it was guarding against. On him it is a pair of coat tails, sort of. */
const HUGGER = [
  plate('body', hoop(0.63, 0.66, 40, 150), [0.5, 0.012, 'x']),
  plate('shade', hoop(0.655, 0.678, 44, 146), [0.17, 0.006, 'x']),
  twin(plate('body', hoop(0.55, 0.65, 46, 144), [0.022, 0.006, 'x'], [0.25, 0, 0]),
    plate('tar', hoop(0.5, 0.56, 70, 130, 5), [0.016, 0.004, 'x'], [0.25, 0, 0]),
    ...[62, 78, 94, 110, 126].map((deg) => box('seam', [0.024, 0.05, 0.016],
      [0.252, Math.sin((deg * Math.PI) / 180) * 0.6, Math.cos((deg * Math.PI) / 180) * 0.6],
      { turn: [UP - (deg * Math.PI) / 180 + 0.5, 0, 0], cut: 0 })),
    tube('gun', [[0.27, 0.36, 0.42], [0.29, 0.1, 0.34], [0.29, -0.02, 0.28]], 0.016, { sides: 6 })),
];

/** Two blades up in the wind. */
const FIN = [
  plate('body', [[0.3, -0.04], [0.02, 0.03], [-0.34, 0.24], [-0.42, 0.22], [-0.24, -0.02], [-0.2, -0.1], [0.24, -0.12]],
    [0.05, 0.014, 'x']),
  plate('shade', [[0.1, 0.0], [-0.3, 0.2], [-0.36, 0.2], [-0.2, 0.0]], [0.058, 0.004, 'x']),
  box('seam', [0.062, 0.02, 0.2], [0, -0.06, 0.06], { cut: 0 }),
  box('glare', [0.03, 0.05, 0.02], [0, -0.06, -0.215], { glow: true, cut: 0 }),
  row(2, [0, 0, 0.3], rod('chrome', [0.014, 0.014, 0.07, 'x', 6], [0, -0.08, 0.04])),
];

/** Six barrels, pointing the way he has just been. */
const CANNON = [
  orbit(6, 'z', rod('steel', [0.023, 0.023, 0.62, 'z', 7], [0, 0.062, 0.3])),
  ...[0.1, 0.34, 0.56].map((z, i) => rod(i === 2 ? 'shade' : 'gun', [0.1, 0.1, 0.04, 'z', 14], [0, 0, z])),
  orbit(6, 'z', rod('seam', [0.013, 0.013, 0.01, 'z', 6], [0, 0.062, 0.612])),
  loft('body', [[-0.32, slab(0.1, 0.1)], [-0.2, slab(0.15, 0.15)], [0.04, slab(0.15, 0.15)], [0.1, slab(0.11, 0.11)]]),
  box('shade', [0.31, 0.05, 0.2], [0, 0.04, -0.08], { cut: 0.01 }),
  rod('gun', [0.08, 0.08, 0.12, 'z', 12], [0, 0, -0.36]),
  // Drum on the side and a belt going into it.
  rod('tar', [0.12, 0.12, 0.15, 'x', 16], [0.21, -0.02, -0.08]),
  lathe('shade', [[0, 0.02], [0.07, 0.016], [0.1, 0], [0, 0]], 'x', [0.285, -0.02, -0.08], { sides: 14 }),
  ...Array.from({ length: 6 }, (_, i) => rod('brass', [0.012, 0.012, 0.07, 'z', 6],
    [0.2 - i * 0.02, 0.1 + Math.sin(i * 0.6) * 0.05, -0.08])),
  tube('cable', [[-0.1, 0.05, -0.3], [-0.17, 0.02, -0.1], [-0.11, -0.05, 0.06]], 0.013, { sides: 5 }),
  box('gun', [0.12, 0.12, 0.16], [0, -0.17, -0.08], { cut: 0.02 }),
  rod('chrome', [0.03, 0.03, 0.17, 'x', 8], [0, -0.18, -0.08]),
];

/** A clip of three magnets with teeth. The teeth are to help with the magnetism. */
const DISCS = [
  ...[-0.055, 0, 0.055].flatMap((x, i) => [
    rod(i === 1 ? 'gun' : 'shade', [0.13, 0.13, 0.022, 'x', 18], [x, 0, 0]),
    ring('spark', [0.095, 0.006, 'x', 16], [x + 0.012, 0, 0], { glow: true }),
    orbit(8, 'x', box('chrome', [0.014, 0.04, 0.03], [x, 0.138, 0], { taper: [1, 0.2, 0.01], cut: 0 }))]),
  rod('chrome', [0.03, 0.03, 0.18, 'x', 8]), box('tar', [0.16, 0.05, 0.2], [0, -0.13, 0], { cut: 0.012 }),
  twin(plate('gun', [[-0.09, -0.14], [0.09, -0.14], [0.04, 0.03], [-0.04, 0.03]], [0.018, 0.004, 'x'], [0.09, 0, 0])),
];

const SMOKERS = [
  ...[[-0.06, 0.0], [0.06, 0.0], [0, 0.1]].flatMap(([x, y]) => [
    lathe('gun', [[0.052, 0.12], [0.056, 0.16], [0.056, -0.1], [0, -0.12], [0, 0.04], [0.042, 0.04], [0.042, 0.12]],
      'z',
      [x, y, 0], { sides: 12 }),
    rod('cream', [0.04, 0.04, 0.02, 'z', 10], [x, y, 0.06]), band('body', 0.056, 0.03, 'z', [x, y, 0.02], 12)]),
  box('tar', [0.2, 0.05, 0.16], [0, -0.07, -0.02], { cut: 0.012 }),
  tube('cable', [[0, -0.02, -0.12], [0.03, -0.08, -0.16], [0.0, -0.1, -0.06]], 0.01, { sides: 5 }),
];

const PLATE = [
  box('cream', [0.4, 0.17, 0.014], [0, 0, 0], { cut: 0.006, decal: 'skidPlate', turn: [0, Math.PI, 0] }),
  box('gun', [0.3, 0.1, 0.03], [0, 0.0, 0.022], { cut: 0.006 }),
  twin(rod('chrome', [0.01, 0.01, 0.02, 'z', 6], [0.17, 0.06, -0.008]),
    lathe('glare', [[0, 0.03], [0.026, 0.024], [0.036, 0], [0, 0]], 'z', [0.25, 0.02, 0.0],
      { glow: true, turn: [Math.PI, 0, 0], sides: 12 }),
    rod('gun', [0.044, 0.044, 0.04, 'z', 12], [0.25, 0.02, 0.022]),
    rod('gun', [0.012, 0.012, 0.1, 'x', 6], [0.21, 0.02, 0.02])),
  tube('gun', [[0, 0.03, 0.02], [0, 0.14, 0.08], [0, 0.22, 0.2]], 0.02, { sides: 6 }),
];

export const TAIL_PARTS = [
  { name: 'seat', shape: SEAT, car: { p: [0, 0.86, -0.46] },
    bone: 'pelvis', bot: { p: [0, 0.0, -0.2], r: [-UP + 0.25, 0, 0] }, delay: 0.1 },
  { name: 'hugger', shape: HUGGER, car: { p: [0, 0.58, -1.3] },
    bone: 'pelvis', bot: { p: [0, 0.2, 0.22], r: [Math.PI + 0.25, 0, 0] }, delay: 0.14 },
  { name: 'fin', mirror: true, shape: FIN, car: { p: [0.32, 1.12, -1.44] },
    bone: 'pelvis', bot: { p: [0.34, 0.0, -0.02], r: [-UP - 0.25, 0, 0.2] }, delay: 0.16 },
  { name: 'cannon', shape: CANNON, car: { p: [0, 1.5, -1.2], r: [0, Math.PI, 0] },
    bone: 'chest', bot: { p: [-0.34, 0.84, -0.42], r: [0, 0, 0] }, delay: 0.12 },
  { name: 'discs', mirror: true, shape: DISCS, car: { p: [0.33, 0.94, -0.52] },
    bone: 'pelvis', bot: { p: [0.36, 0.06, 0.02] }, delay: 0.2 },
  { name: 'smokers', mirror: true, shape: SMOKERS, car: { p: [0.2, 0.3, -0.62], r: [0, Math.PI, 0] },
    bone: 'chest', bot: { p: [0.22, -0.26, -0.24], r: [Math.PI + 0.5, 0, 0] }, delay: 0.18 },
  { name: 'plate', shape: PLATE, car: { p: [0, 0.8, -2.02] },
    bone: 'chest', bot: { p: [0, -0.5, -0.3], r: [0.1, 0, 0] }, delay: 0.24 },
];
