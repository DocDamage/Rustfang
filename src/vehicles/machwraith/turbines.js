// The reason for everything else: two turbines, the ring they feed, and the small burners on wrists and heels.
// A pod lies along Z with its mouth at the front. On the robot it hangs on his back, mouth up.
import { band } from '../../parts/fittings.js';
import { ram } from '../../parts/mechanics.js';
import { arc, box, lathe, loft, orbit, plate, rod, row, tube, twin } from '../../parts/pieces.js';
import { fin, vents } from './shapes.js';

const UP = Math.PI / 2;
const R = 0.2;

const POD = [
  // Lip, throat, then the cowling in white over black, with the hot end left bare.
  lathe('chrome', [[R * 0.8, 0.6], [R * 0.86, 0.69], [R * 0.96, 0.71], [R * 1.03, 0.66], [R * 1.05, 0.58]], 'z',
    [0, 0, 0], { sides: 26 }),
  lathe('ink', [[R * 0.8, 0.66], [R * 0.76, 0.4], [R * 0.7, 0.3], [0, 0.29]], 'z', [0, 0, 0], { sides: 22 }),
  lathe('body', [[R * 1.0, 0.6], [R * 1.1, 0.48], [R * 1.12, 0.26], [R * 1.06, 0.1], [R * 1.0, 0.1]], 'z', [0, 0, 0],
    { sides: 26 }),
  lathe('ink', [[R * 1.02, 0.12], [R * 1.0, -0.1], [R * 0.94, -0.2]], 'z', [0, 0, 0], { sides: 24 }),
  lathe('gun', [[R * 0.98, -0.16], [R * 1.02, -0.2], [R * 0.98, -0.42], [R * 0.86, -0.52], [0, -0.52]], 'z', [0, 0, 0],
    { sides: 24 }),
  band('shade', R * 1.1, 0.045, 'z', [0, 0, 0.1], 26), band('chrome', R * 0.99, 0.03, 'z', [0, 0, -0.18], 24),
  // Glow from the fire inside, seen through the slots.
  orbit(9, 'z', box('core', [0.026, 0.012, 0.15], [0, R * 1.0, -0.31], { cut: 0, glow: true })),
  orbit(9, 'z', box('burnt', [0.05, 0.022, 0.2], [0, R * 0.99, -0.31], { cut: 0.005 }), Math.PI / 9),
  orbit(12, 'z', rod('chrome', [0.009, 0.009, 0.016, 'y', 6], [0, R * 1.03, 0.03])),
  orbit(5, 'z', box('seam', [0.008, 0.012, 0.4], [0, R * 1.11, 0.36], { cut: 0 }), 0.4),
  // Fuel lines, a gearbox underneath, and a door somebody lost the key to.
  box('gun', [0.15, 0.09, 0.3], [0, -R * 1.02, -0.02], { cut: 0.02 }),
  row(3, [0, 0, 0.09], rod('steel', [0.03, 0.03, 0.1, 'x', 10], [0, -R * 1.18, -0.02])),
  twin(tube('cable', [[0.07, -R * 1.05, 0.1], [0.17, -R * 0.75, 0.0], [0.17, -R * 0.7, -0.2], [0.08, -R * 0.95, -0.36]],
    0.014, { sides: 6 }),
  tube('copper', [[0.05, -R * 1.1, -0.14], [0.12, -R * 1.0, -0.26], [0.1, -R * 0.9, -0.44]], 0.011, { sides: 5 })),
  box('body', [0.14, 0.012, 0.22], [0, R * 1.115, 0.36], { cut: 0, decal: 'machIntake', turn: [0, UP, 0] }),
];

/** Blades in the mouth, and the spinner. Turns whenever anything else does. */
const FAN = [
  orbit(12, 'z', plate('steel', [[-0.012, 0.03], [0.02, 0.03], [0.055, R * 0.78], [0.0, R * 0.78]], [0.01, 0, 'z'],
    [0, 0, 0], { turn: [0, 0.5, 0] })),
  lathe('shade', [[R * 0.3, -0.03], [R * 0.28, 0.02], [R * 0.16, 0.08], [0, 0.11]], 'z', [0, 0, 0], { sides: 16 }),
  box('body', [0.012, 0.05, 0.03], [0.012, 0.025, 0.07], { cut: 0, turn: [0.6, 0, 0.6] }),
];

/** Petals that open for more of everything. */
const NOZZLE = [
  lathe('burnt', [[R * 0.88, 0.1], [R * 0.95, 0.04], [R * 0.86, -0.14], [R * 0.74, -0.16], [R * 0.78, 0.06]], 'z',
    [0, 0, 0], { sides: 22 }),
  orbit(10, 'z', loft('gun', [[-0.24, [[-0.032, -0.008], [0.032, -0.008], [0.028, 0.008], [-0.028, 0.008]]],
    [0.02, [[-0.056, -0.01], [0.056, -0.01], [0.05, 0.014], [-0.05, 0.014]]]], [0, R * 0.86, 0],
  { turn: [0.1, 0, 0] })),
  orbit(10, 'z', box('ink', [0.014, 0.02, 0.16], [0, R * 0.98, -0.02], { cut: 0 }), Math.PI / 10),
  lathe('core', [[0, -0.02], [R * 0.42, -0.02], [R * 0.7, -0.06], [R * 0.72, -0.09], [0, -0.07]], 'z', [0, 0, 0],
    { sides: 18, glow: true }),
  lathe('ink', [[R * 0.26, -0.05], [R * 0.2, -0.14], [0, -0.22]], 'z', [0, 0, 0], { sides: 12 }),
];

/** Holds the pod on, whichever way up. */
const PYLON = [
  loft('ink', [[-0.36, [[-0.12, -0.03], [0.12, -0.02], [0.12, 0.03], [-0.12, 0.03]]],
    [0.0, [[-0.16, -0.05], [0.13, -0.03], [0.13, 0.05], [-0.16, 0.06]]],
    [0.34, [[-0.1, -0.02], [0.1, -0.02], [0.1, 0.02], [-0.1, 0.02]]]]),
  box('shade', [0.22, 0.012, 0.05], [0, 0.056, 0.05], { cut: 0 }), vents(4, [0, 0, 0.05], [0.12, 0.02, 0.018],
    [0, 0.052, -0.1]),
  ram(-0.02, -0.07, -0.26, 0.26, 0.024), twin(rod('chrome', [0.02, 0.02, 0.09, 'y', 8], [0.1, 0, 0.22])),
];

const FINS = [
  fin('ink', 0.46, 0.3, 0.2, 0.022), fin('shade', 0.2, 0.31, 0.2, 0.026, [0, 0.0, -0.16]),
  box('body', [0.05, 0.04, 0.4], [0, 0.0, 0.0], { cut: 0.012 }), box('core', [0.028, 0.014, 0.1], [0, 0.285, -0.3],
    { glow: true, cut: 0, turn: [0.1, 0, 0] }),
  row(3, [0, 0, 0.13], rod('chrome', [0.01, 0.01, 0.06, 'x', 6], [0, 0.01, 0])),
];

const HALO = 0.63;
const at = (deg, r = HALO) => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r];
const NODES = [-24, 10, 50, 90, 130, 170, 204];

/** A horseshoe of plumbing round the back wheel. Lying on his shoulders it is something else entirely. */
const RING = [
  tube('gun', arc(0, 0, HALO, -38, 218, 26).map(([z, y]) => [0, y, z]), 0.036, { sides: 9 }),
  twin(tube('core', arc(0, 0, HALO, -34, 214, 26).map(([z, y]) => [0.034, y, z]), 0.01, { sides: 5, glow: true })),
  plate('ink', [...arc(0, 0, HALO + 0.075, -34, 214, 26), ...arc(0, 0, HALO + 0.012, 214, -34, 26)],
    [0.026, 0.004, 'x']),
  // A small burner at each station, and a swept vane between them.
  ...NODES.flatMap((deg) => {
    const [z, y] = at(deg);
    return [rod('body', [0.074, 0.074, 0.1, 'x', 14], [0, y, z]),
      rod('shade', [0.082, 0.082, 0.03, 'x', 14], [0, y, z]),
      twin(rod('core', [0.044, 0.044, 0.012, 'x', 12], [0.05, y, z], { glow: true }),
        rod('ink', [0.015, 0.015, 0.02, 'x', 6], [0.054, y, z]))];
  }),
  ...NODES.slice(1).flatMap((deg, i) => {
    const a = (((deg + NODES[i]) / 2) * Math.PI) / 180;
    return [plate('shade', [[-0.06, 0], [0.06, 0], [0.02, 0.09], [-0.09, 0.17], [-0.05, 0.07]], [0.03, 0.008, 'x'],
      [0, Math.sin(a) * (HALO + 0.06), Math.cos(a) * (HALO + 0.06)], { turn: [UP - a, 0, 0] })];
  }),
  ...[-38, 218].flatMap((deg) => { const [z, y] = at(deg); return [rod('chrome', [0.05, 0.05, 0.08, 'x', 10],
    [0, y, z])]; }),
];

/** A turbine the size of a drinks can, on each wrist. */
const WRIST = [
  lathe('body', [[0.05, 0.2], [0.075, 0.18], [0.088, 0.06], [0.08, -0.08], [0.06, -0.1]], 'z', [0, 0, 0],
    { sides: 18 }),
  lathe('chrome', [[0.05, 0.17], [0.062, 0.215], [0.076, 0.19]], 'z', [0, 0, 0], { sides: 16 }),
  lathe('ink', [[0.055, 0.19], [0.05, 0.12], [0, 0.11]], 'z', [0, 0, 0], { sides: 12 }),
  orbit(6, 'z', box('steel', [0.02, 0.05, 0.01], [0, 0.028, 0.14], { cut: 0, turn: [0, 0.6, 0] })),
  lathe('burnt', [[0.064, -0.06], [0.074, -0.1], [0.062, -0.2], [0.05, -0.2], [0.054, -0.08]], 'z', [0, 0, 0],
    { sides: 14 }),
  lathe('core', [[0, -0.12], [0.05, -0.13], [0.05, -0.15], [0, -0.14]], 'z', [0, 0, 0], { sides: 12, glow: true }),
  band('shade', 0.084, 0.03, 'z', [0, 0, 0.02], 16), box('gun', [0.08, 0.05, 0.16], [-0.06, 0, 0.02], { cut: 0.01 }),
  orbit(5, 'z', rod('chrome', [0.007, 0.007, 0.012, 'y', 5], [0, 0.088, 0.07])),
];

const HEEL = [
  lathe('burnt', [[0.05, 0.1], [0.066, 0.06], [0.07, -0.06], [0.056, -0.12], [0.044, -0.12], [0.05, 0.02]], 'z',
    [0, 0, 0], { sides: 14 }),
  lathe('core', [[0, -0.04], [0.044, -0.05], [0.044, -0.07], [0, -0.06]], 'z', [0, 0, 0], { sides: 12, glow: true }),
  band('chrome', 0.068, 0.02, 'z', [0, 0, 0.02], 14), box('ink', [0.09, 0.06, 0.12], [0, 0.05, 0.05], { cut: 0.012 }),
  tube('copper', [[0.04, 0.04, 0.1], [0.075, 0.02, 0.04], [0.06, 0.02, -0.04]], 0.009, { sides: 5 }),
];

const PODS = { car: [0.45, 0.68, -0.98], bot: [0.33, 0.06, -0.8] };
const [px, py, pz] = PODS.car;
const [bx, by, bz] = PODS.bot;

export const TURBINE_PARTS = [
  { name: 'pod', mirror: true, shape: POD, car: { p: PODS.car }, bone: 'chest', bot: { p: PODS.bot, r: [-UP, 0, 0.1] },
    delay: 0.14 },
  { name: 'fan', mirror: true, whirl: ['z', 9], shape: FAN, car: { p: [px, py, pz + 0.48] },
    bone: 'chest', bot: { p: [bx - 0.05, by + 0.48, bz], r: [-UP, 0, 0.1] }, delay: 0.14 },
  { name: 'jetMain', mirror: true, shape: NOZZLE, car: { p: [px, py, pz - 0.55] },
    bone: 'chest', bot: { p: [bx + 0.055, by - 0.55, bz], r: [-UP, 0, 0.1] }, delay: 0.14 },
  { name: 'pylon', mirror: true, shape: PYLON, car: { p: [0.31, 0.9, -0.8], r: [0, 0, -0.5] },
    bone: 'chest', bot: { p: [0.2, 0.08, -0.62], r: [-UP, 0, 0] }, delay: 0.1 },
  { name: 'podFin', mirror: true, shape: FINS, car: { p: [0.56, 0.84, -1.1], r: [0, 0, -0.55] },
    bone: 'chest', bot: { p: [0.5, 0.0, -0.9], r: [-UP, 0, -1.05] }, delay: 0.18 },
  { name: 'halo', shape: RING, car: { p: [0, 0.52, -1.05] },
    bone: 'chest', bot: { p: [0, 0.62, -0.36], r: [0, UP, 0] }, delay: 0.24 },
  { name: 'jetFist', mirror: true, shape: WRIST, car: { p: [0.25, 0.42, -0.42] },
    bone: 'foreArm', bot: { p: [0.17, -0.5, -0.02], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'jetHeel', mirror: true, shape: HEEL, car: { p: [0.1, 1.2, -1.36], r: [0.2, 0, 0] },
    bone: 'calf', bot: { p: [0, -0.74, -0.17], r: [-1.1, 0, 0] }, delay: 0.22 },
];
