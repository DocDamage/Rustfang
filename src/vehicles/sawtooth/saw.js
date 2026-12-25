// The chainsaw: a lance on the sidecar's flank, the whole right forearm on the robot.
// Each part has a place on the vehicle and a place on the robot; see hellblock/front.js for the format.
// Everything here is placed from the sidecar's own centre line. The bar runs along +Z.
import { arc, box, lathe, loft, orbit, plate, ring, rod, row, tube } from '../../parts/pieces.js';

const UP = Math.PI / 2;
const BASE = -0.16;
const NOSE = 1.52; // where the straight edges end and the round tip begins
const HALF = 0.125;

/** One cutter with its two chain links, sitting on the bar's edge with +Y outward and +Z along the chain. */
const cutter = (at, angle) => [
  plate('chrome', [[-0.034, 0], [0.036, 0], [0.05, 0.072], [0.02, 0.05]], [0.05, 0.007, 'x'], at,
    { turn: [angle, 0, 0] }),
  box('iron', [0.062, 0.026, 0.06], at, { turn: [angle, 0, 0], cut: 0 }),
];

/** Cutters all the way round: out along the top, over the nose and back underneath. */
function chain() {
  const long = NOSE - BASE;
  const straight = 20;
  const edge = (side) => Array.from({ length: straight }, (_, i) => (
    cutter([0, HALF * side, BASE + (long * (i + 0.5)) / straight], side > 0 ? 0 : Math.PI)));
  const tip = Array.from({ length: 5 }, (_, i) => {
    const a = (Math.PI * (i + 0.5)) / 5;
    return cutter([0, Math.cos(a) * HALF, NOSE + Math.sin(a) * HALF], a);
  });
  return [edge(1), edge(-1), tip];
}

const rounded = (half) => [[BASE, -half], ...arc(NOSE, 0, half, -90, 90, 9), [BASE, half]];

const BAR = [
  plate('steel', rounded(HALF - 0.012), [0.04, 0.006, 'x']),
  plate('dark', rounded(HALF), [0.02, 0.003, 'x']),
  chain(),
  box('body', [0.047, 0.15, 0.94], [0, 0, 0.76], { cut: 0, decal: 'sawtoothScript' }),
  // Slots for the adjuster, lightening holes and the nose sprocket.
  box('seam', [0.044, 0.03, 0.2], [0, 0, 0.02], { cut: 0.004 }),
  row(2, [0, 0.13, 0], rod('seam', [0.018, 0.018, 0.046, 'x', 8], [0, 0, 0.17])),
  rod('chrome', [0.062, 0.062, 0.054, 'x', 18], [0, 0, NOSE]), rod('iron', [0.026, 0.026, 0.066, 'x', 8], [0, 0, NOSE]),
  orbit(6, 'x', rod('seam', [0.008, 0.008, 0.058, 'x', 6], [0, 0.044, 0])).map((hole) => {
    const a = hole.spin[1];
    return { ...hole, spin: undefined, at: [0, Math.cos(a) * 0.044, NOSE + Math.sin(a) * 0.044] };
  }),
  row(3, [0, 0, 0.05], box('dark', [0.045, 0.1, 0.012], [0, 0, 1.36], { cut: 0 })),
];

const housing = (w, low, high) => [[-w * 0.8, low], [w * 0.8, low], [w, low + 0.05], [w, high - 0.06], [w * 0.6, high],
  [-w * 0.6, high], [-w, high - 0.06], [-w, low + 0.05]];

// Outside is -X, away from the hull: that side carries the pull starter.
const POWERHEAD = [
  loft('body', [[-0.3, housing(0.1, -0.1, 0.08)], [-0.22, housing(0.13, -0.15, 0.13)],
    [0.12, housing(0.13, -0.15, 0.15)],
    [0.2, housing(0.12, -0.13, 0.09)]]),
  loft('stripe', [[-0.2, [[-0.07, 0.12], [0.07, 0.12], [0.06, 0.19], [-0.06, 0.19]]],
    [0.06, [[-0.08, 0.14], [0.08, 0.14], [0.06, 0.21], [-0.06, 0.21]]]]),
  rod('chrome', [0.03, 0.036, 0.03, 'y', 6], [0, 0.215, -0.06]),
  // Pull starter with slots, cord and handle.
  lathe('shade', [[0, 0.055], [0.075, 0.05], [0.112, 0.024], [0.118, 0], [0, 0]], 'x', [-0.128, 0, -0.08],
    { sides: 20, turn: [0, Math.PI, 0] }),
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => box('seam', [0.02, 0.05, 0.014], [-0.168, Math.cos(i * 0.9) * 0.072,
    -0.08 + Math.sin(i * 0.9) * 0.072], { turn: [i * 0.9, 0, 0], cut: 0 })),
  rod('chrome', [0.022, 0.022, 0.02, 'x', 6], [-0.186, 0, -0.08]),
  box('rubber', [0.03, 0.03, 0.09], [-0.15, 0.11, -0.16]), tube('cable', [[-0.15, 0.1, -0.16], [-0.17, 0.06, -0.13],
    [-0.166, 0.03, -0.1]], 0.006, { sides: 4 }),
  // Clutch cover on the hull side, with the two bar nuts and a wood-chip chute.
  loft('stripe', [[-0.14, [[0.12, -0.12], [0.165, -0.1], [0.165, 0.08], [0.12, 0.1]]],
    [0.28, [[0.03, -0.1], [0.075, -0.09], [0.075, 0.08], [0.03, 0.09]]]]),
  row(2, [0, 0, 0.09], rod('chrome', [0.022, 0.022, 0.03, 'x', 6], [0.14, 0, 0.02])),
  // Finned barrel, plug and muffler at the front.
  row(6, [0, 0, 0.022], box('iron', [0.2, 0.19, 0.01], [-0.01, 0.02, 0.25], { cut: 0.003 })),
  box('steel', [0.13, 0.12, 0.14], [-0.01, 0.02, 0.25]),
  rod('cream', [0.016, 0.02, 0.06, 'y', 8], [-0.02, 0.14, 0.24]),
  tube('cable', [[-0.02, 0.17, 0.24], [-0.05, 0.22, 0.16], [-0.07, 0.17, 0.08]], 0.011, { sides: 5 }),
  box('copper', [0.07, 0.12, 0.13], [-0.13, -0.05, 0.25]),
  rod('seam', [0.022, 0.022, 0.012, 'x', 10], [-0.17, -0.05, 0.27]),
  row(3, [0, 0.03, 0], box('seam', [0.012, 0.01, 0.06], [-0.166, -0.05, 0.215], { cut: 0 })),
  // Fuel and chain-oil caps, warning plate and stickers.
  ...[[-0.2, 'amber'], [0.06, 'cream']].map(([z, color]) => rod(color === 'amber' ? 'brass' : 'steel',
    [0.036, 0.036, 0.03, 'x', 8], [-0.13, -0.09, z])),
  box('body', [0.014, 0.1, 0.16], [-0.13, 0.05, 0.08], { decal: 'warning', cut: 0 }),
  box('body', [0.2, 0.012, 0.12], [0, -0.15, -0.06], { decal: 'sawtoothStickers', cut: 0 }),
  row(4, [0, 0, 0.12], rod('steel', [0.01, 0.01, 0.014, 'x', 6], [-0.132, -0.12, -0.04])),
];

/** Rear grip on the saw; elbow guard on the robot. */
const TRIGGER_GRIP = [
  // A D-shaped loop with both ends sunk into the powerhead.
  tube('stripe', [[0, 0.03, 0.2], [0, 0.11, 0.1], [0, 0.13, -0.05], [0, 0.06, -0.17], [0, -0.07, -0.18],
    [0, -0.13, -0.08], [0, -0.12, 0.18]], 0.03, { sides: 7 }),
  box('rubber', [0.075, 0.035, 0.18], [0, 0.145, 0.0], { taper: [0.8, 0.9, 0] }),
  row(5, [0, 0, 0.035], box('dark', [0.08, 0.012, 0.014], [0, 0.163, 0.0], { cut: 0 })),
  box('shade', [0.024, 0.06, 0.05], [0, 0.08, 0.02], { turn: [0.4, 0, 0] }),
  box('dark', [0.02, 0.05, 0.03], [0, 0.17, -0.08], { turn: [-0.4, 0, 0] }),
  plate('stripe', [[-0.16, -0.12], [0.12, -0.12], [0.12, -0.16], [-0.1, -0.17]], [0.16, 0.012, 'x']),
  row(3, [0, 0, 0.06], box('dark', [0.13, 0.014, 0.02], [0, -0.172, 0.0], { cut: 0 })),
];

/** Front handle and chain brake. On the robot it wraps the wrist like a rapier's basket. */
const BASKET = [
  tube('chrome', [[-0.15, -0.14, 0], [-0.21, 0, 0.02], [-0.16, 0.19, 0.03], [0, 0.25, 0.02], [0.14, 0.19, 0],
    [0.17, 0.04, -0.01]], 0.024, { sides: 7 }),
  tube('rubber', [[-0.17, 0.17, 0.03], [-0.08, 0.235, 0.026], [0.02, 0.25, 0.02], [0.1, 0.22, 0.008]], 0.034,
    { sides: 7 }),
  row(5, [0.036, 0, 0], box('dark', [0.008, 0.03, 0.074], [-0.02, 0.262, 0.018], { cut: 0 })),
  tube('steel', [[-0.2, 0.04, 0.02], [-0.13, 0.1, 0.12], [0.0, 0.14, 0.15], [0.12, 0.1, 0.1], [0.16, 0.06, 0]], 0.014,
    { sides: 6 }),
  // Kick-back paddle.
  plate('body', [[-0.15, 0.13], [0.13, 0.13], [0.11, 0.27], [0.05, 0.33], [-0.09, 0.33], [-0.14, 0.27]],
    [0.026, 0.008, 'z'], [0, 0, 0.13], { turn: [0.12, 0, 0] }),
  row(3, [0.07, 0, 0], box('seam', [0.04, 0.1, 0.034], [-0.01, 0.25, 0.114], { cut: 0 })),
  row(2, [0.32, 0, 0], rod('steel', [0.03, 0.03, 0.03, 'x', 8], [-0.02, -0.12, 0])),
  box('iron', [0.05, 0.05, 0.05], [0.16, 0.04, 0]), ring('steel', [0.034, 0.009, 'z', 10], [-0.15, -0.14, 0]),
];

/** Cradle that carries the bar along the hull; a sheath on the robot's left hip. */
const SCABBARD = [
  plate('stripe', [[-0.45, 0.05], [0.36, 0.05], [0.46, -0.02], [0.36, -0.09], [-0.45, -0.09]], [0.09, 0.014, 'x'],
    [0, -0.02, 0]),
  row(9, [0, 0, 0.09], box('dark', [0.1, 0.1, 0.018], [0, -0.04, -0.03], { cut: 0.004 })),
  loft('chrome', [[0.3, [[-0.056, -0.12], [0.056, -0.12], [0.056, 0.04], [-0.056, 0.04]]],
    [0.4, [[-0.054, -0.1], [0.054, -0.1], [0.054, 0.03], [-0.054, 0.03]]],
    [0.5, [[-0.018, -0.05], [0.018, -0.05], [0.018, -0.02], [-0.018, -0.02]]]]),
  loft('chrome', [[-0.48, [[-0.058, -0.12], [0.058, -0.12], [0.058, 0.04], [-0.058, 0.04]]],
    [-0.4, [[-0.056, -0.12], [0.056, -0.12], [0.056, 0.04], [-0.056, 0.04]]]]),
  // Hangers bolted to the hull.
  ...[-0.3, 0.02].flatMap((z) => [
    tube('iron', [[0.03, -0.04, z], [0.08, -0.07, z], [0.16, -0.2, z]], 0.024, { sides: 6 }),
    rod('steel', [0.022, 0.022, 0.1, 'x', 8], [0.05, -0.05, z]),
    ring('chrome', [0.03, 0.009, 'x', 12], [-0.05, -0.02, z])]),
  tube('leather', [[-0.05, 0.0, -0.36], [-0.08, 0.06, -0.3], [-0.06, 0.09, -0.2], [0.0, 0.06, -0.22]], 0.016,
    { sides: 5 }),
];

export const SAW_PARTS = [
  { name: 'sawBar', shape: BAR, car: { p: [-0.43, 0.93, 0.36] },
    bone: 'foreArmR', bot: { p: [0.02, -0.52, 0.0], r: [UP, 0, 0] }, delay: 0.2 },
  { name: 'powerhead', shape: POWERHEAD, car: { p: [-0.43, 0.93, 0.02] },
    bone: 'foreArmR', bot: { p: [0.0, -0.36, 0.0], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'triggerGrip', shape: TRIGGER_GRIP, car: { p: [-0.43, 0.93, -0.42] },
    bone: 'foreArmR', bot: { p: [0, 0.06, -0.04], r: [UP, 0, 0] }, delay: 0.14 },
  { name: 'basket', shape: BASKET, car: { p: [-0.43, 0.94, 0.16] },
    bone: 'foreArmR', bot: { p: [0.0, -0.66, 0.0], r: [UP, 0, 0] }, delay: 0.18 },
  { name: 'scabbard', shape: SCABBARD, car: { p: [-0.335, 0.93, 0.76] }, sway: 0.25,
    bone: 'pelvis', bot: { p: [0.46, -0.32, -0.22], r: [2.05, 0, 0.1 + Math.PI] }, delay: 0.1 },
];
