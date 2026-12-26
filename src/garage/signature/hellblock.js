// Hellblock's horns, club and locks. Horns start out from the temple: +X out, +Y up, +Z ahead.
import { box, lathe, orbit, ring, rod, row, tube, twin } from '../../parts/pieces.js';

import { ONI_PLATES } from './mounts.js';

const QUARTER = Math.PI / 2;

/** A horn's stretch along `path`, getting thinner from `thick` to `thin`. */
const stretch = (path, thick, thin, color = 'kBone') => path.slice(1).map((to, i) => (
  tube(color, [path[i], to], thick + ((thin - thick) * (i + 0.5)) / (path.length - 1), { sides: 9 })));

const ROOT = [
  lathe('iron', [[0, 0.1], [0.1, 0.09], [0.135, 0.03], [0.14, -0.05], [0, -0.05]], 'x', [0, 0, 0], { sides: 12 }),
  orbit(6, 'x', rod('steel', [0.016, 0.016, 0.02, 'x', 6], [0.06, 0.108, 0])),
  stretch([[0.04, 0, 0], [0.17, 0.05, 0.03], [0.29, 0.13, 0.05], [0.37, 0.25, 0.05]], 0.098, 0.084),
  ring('iron', [0.09, 0.02, 'y', 14], [0.345, 0.21, 0.05], { turn: [0, 0, -0.55] }),
];
const MIDDLE = [
  stretch([[-0.02, -0.04, 0], [0.04, 0.1, -0.01], [0.055, 0.25, -0.03]], 0.082, 0.066),
  ring('brass', [0.078, 0.02, 'y', 14], [0, 0.0, 0], { turn: [0, 0, -0.4] }),
  ring('iron', [0.07, 0.016, 'y', 14], [0.055, 0.23, -0.028]),
];
// It splits in two, like nobody else's.
const FORK = [
  stretch([[0, -0.03, 0], [0.06, 0.1, 0], [0.14, 0.21, 0.01]], 0.062, 0.04),
  stretch([[0.12, 0.18, 0.01], [0.2, 0.33, 0.03]], 0.034, 0.018, 'stripe'),
  stretch([[0, -0.03, 0], [-0.05, 0.12, 0.02], [-0.045, 0.27, 0.05]], 0.06, 0.036),
  stretch([[-0.045, 0.24, 0.045], [-0.01, 0.42, 0.09]], 0.032, 0.014, 'stripe'),
];
// Broken bone, and what glows inside it.
const SNAPPED = [
  orbit(5, 'y', box('kBone', [0.03, 0.13, 0.03], [0.053, 0.05, 0], { taper: [0.2, 0.2, 0], turn: [0, 0, 0.2] })),
  rod('ember', [0.042, 0.05, 0.04, 'y', 8], [0, 0.02, 0], { glow: true }),
];

const kabuto = () => [
  ...ONI_PLATES,
  { name: 'hornRoot', mirror: true, shape: ROOT, delay: 0.12, bone: 'head',
    car: { p: [0.22, 1.13, 2.02], r: [1.42, 0, 0] }, bot: { p: [0.25, 0.42, 0.1], r: [-0.08, 0, 0] },
    work: { car: { p: [0.24, 0.98, 2.24], r: [1.62, -0.12, 0] }, bot: { p: [0.23, 0.44, 0.16], r: [1.15, -0.1, 0] } } },
  { name: 'hornMiddle', mirror: true, on: 'hornRoot', shape: MIDDLE, at: { p: [0.38, 0.27, 0.05] }, breaks: true,
    delay: 0.12 },
  { name: 'hornFork', mirror: true, on: 'hornMiddle', shape: FORK, at: { p: [0.055, 0.27, -0.03] }, breaks: true,
    delay: 0.12, work: { at: { p: [0.055, 0.31, -0.03], r: [0, 0.5, 0] } } },
  { name: 'hornStump', mirror: true, on: 'hornRoot', shape: SNAPPED,
    at: { p: [0.37, 0.25, 0.05], r: [0, 0, -0.45] }, when: 'lost', delay: 0.12 },
];

const stud = (radius) => lathe('chrome', [[0, 0.055], [0.022, 0.045], [0.034, 0.01], [0.036, 0], [0, 0]], 'x',
  [radius, 0, 0], { sides: 8 });
// The head of the club, handle end down. Its foot is at 0.
const HEAD = [
  rod('iron', [0.17, 0.115, 1.08, 'y', 8], [0, 0.56, 0]),
  [0.2, 0.42, 0.64, 0.86].flatMap((y, i) => orbit(8, 'y', { ...stud(0.115 + i * 0.013), at: [0.115 + i * 0.013, y, 0] },
    i % 2 ? 0.39 : 0)),
  ring('body', [0.128, 0.024, 'y', 16], [0, 0.31, 0]), ring('body', [0.15, 0.024, 'y', 16], [0, 0.75, 0]),
  lathe('steel', [[0, 0.07], [0.1, 0.06], [0.178, 0.0], [0.185, -0.07], [0.165, -0.09], [0, -0.09]], 'y', [0, 1.11, 0],
    { sides: 8 }),
  lathe('chrome', [[0.05, 0.05], [0.13, 0.04], [0.14, -0.04], [0.05, -0.06]], 'y', [0, 0.02, 0], { sides: 14 }),
];
// Exhaust pipe, wrapped where the hands go.
const HANDLE = [
  rod('chrome', [0.05, 0.05, 1.0, 'y', 12], [0, -0.46, 0]),
  rod('leather', [0.062, 0.062, 0.74, 'y', 10], [0, -0.5, 0]),
  row(8, [0, 0.088, 0], ring('kRope', [0.063, 0.011, 'y', 10], [0, -0.5, 0], { turn: [0.28, 0, 0.12] })),
  lathe('iron', [[0, 0.05], [0.085, 0.045], [0.1, 0], [0.07, -0.05], [0, -0.06]], 'y', [0, -0.95, 0], { sides: 10 }),
  ring('steel', [0.05, 0.014, 'x', 10], [0, -1.04, 0]),
];
const HANDLE_END = [
  orbit(5, 'y', box('iron', [0.025, 0.15, 0.04], [0.045, 0.08, 0], { taper: [0.3, 0.2, 0], turn: [0, 0, -0.15] })),
  rod('ember', [0.03, 0.036, 0.04, 'y', 8], [0, 0.03, 0], { glow: true }),
];
// What holds it to the car, and to his back.
const CLAMP = [
  box('iron', [0.05, 0.3, 0.14], [-0.02, 0, 0]), box('steel', [0.18, 0.05, 0.12], [0.06, -0.15, 0], { cut: 0.012 }),
  row(2, [0, 0.2, 0], rod('chrome', [0.02, 0.02, 0.02, 'x', 6], [0.012, 0, 0])),
];

const club = () => [
  { name: 'clubHandle', shape: HANDLE, delay: 0.2, bone: 'chest',
    car: { p: [1.24, 0.52, 0.12], r: [-QUARTER, 0, 0] }, bot: { p: [0.12, 0.2, -1.08], r: [0, 0, 0.62] },
    work: { car: { p: [1.5, 1.02, 0.5], r: [2.84, 0, 0.2] }, bone: 'grip', bot: { p: [0, 0.52, 0] } } },
  { name: 'clubHead', on: 'clubHandle', shape: HEAD, at: { p: [0, -0.5, 0] }, slide: [0, 0.5, 0], breaks: true,
    delay: 0.2, work: { at: { p: [0, 0, 0] } } },
  { name: 'clubStump', on: 'clubHandle', shape: HANDLE_END, at: { p: [0, 0.02, 0] }, when: 'lost', delay: 0.2 },
  { name: 'clubClamp', shape: CLAMP, delay: 0.2, bone: 'chest', car: { p: [1.14, 0.57, 0.1] },
    bot: { p: [0.1, 0.1, -0.98], r: [0, QUARTER, 0] } },
];

const HIP = [
  lathe('iron', [[0, 0.1], [0.12, 0.09], [0.19, 0.04], [0.2, -0.04], [0, -0.05]], 'x', [0, 0, 0], { sides: 10 }),
  orbit(5, 'x', box('steel', [0.05, 0.07, 0.05], [0.05, 0.17, 0], { cut: 0.01 })),
  lathe('brass', [[0, 0.05], [0.06, 0.04], [0.075, 0], [0, 0]], 'x', [0.09, 0, 0], { sides: 6 }),
];
// Two bull's horns bent round the hip.
const HOOKS = [
  [1, -1].map((way) => stretch([[0, 0.02, way * 0.05], [0.03, 0.12, way * 0.17], [0.06, 0.26, way * 0.18],
    [0.08, 0.36, way * 0.11]], 0.045, 0.02)),
];
const HEEL = [
  box('iron', [0.24, 0.3, 0.13], [0, 0.06, 0], { cut: 0.03, taper: [0.9, 0.9, 0] }),
  twin(rod('chrome', [0.03, 0.03, 0.34, 'y', 8], [0.085, 0.02, -0.06])),
  box('shade', [0.16, 0.12, 0.03], [0, 0.1, 0.075], { cut: 0.012 }),
];
const SPIKE = [
  rod('steel', [0.07, 0.055, 0.2, 'y', 8]), rod('chrome', [0.055, 0.004, 0.24, 'y', 8], [0, -0.21, 0]),
  ring('iron', [0.066, 0.018, 'y', 10], [0, -0.07, 0]),
];
/** A rope as thick as an arm, twisted out of two. */
const twist = (turn) => Array.from({ length: 23 }, (_, i) => {
  const x = -0.48 + (i / 22) * 0.96;
  const a = i * 0.86 + turn;
  return [x, Math.cos(a) * 0.036 - (0.23 - x * x) * 0.4, Math.sin(a) * 0.036 + 0.02];
});
const ROPE = [
  tube('kRope', twist(0), 0.048, { sides: 6 }), tube('kRope', twist(Math.PI), 0.048, { sides: 6 }),
  twin(ring('leather', [0.078, 0.022, 'x', 10], [0.45, 0, 0.02])),
];
// Paper streamers, folded out of a road map.
const streamer = [0, 1, 2].map((i) => box('kGlove', [0.1, 0.12, 0.012], [(i % 2) * 0.05 - 0.02, -0.07 - i * 0.1, 0],
  { turn: [0, 0, i % 2 ? 0.5 : -0.5], cut: 0 }));

const dojo = () => [
  { name: 'hipLock', mirror: true, shape: HIP, delay: 0.16, bone: 'pelvis',
    car: { p: [1.04, 1.11, -1.92], r: [0, 0, 0.5] }, bot: { p: [0.86, 0.16, -0.06], r: [0, 0, 0.12] } },
  { name: 'hipHooks', mirror: true, on: 'hipLock', shape: HOOKS, at: { r: [0.5, 0, 0] }, breaks: true, delay: 0.16,
    work: { at: { p: [0.03, 0, 0], r: [2.9, 0, 0] } } },
  { name: 'heelLock', mirror: true, shape: HEEL, delay: 0.24, bone: 'foot',
    car: { p: [0.74, 0.42, -2.56] }, bot: { p: [0, 0.2, -0.56] },
    work: { car: { p: [0.86, 0.36, -2.62], r: [0.3, 0.2, 0] }, bot: { p: [0, 0.14, -0.62], r: [0.35, 0, 0] } } },
  { name: 'heelSpike', mirror: true, on: 'heelLock', shape: SPIKE, at: { p: [0, 0.08, 0] }, breaks: true, delay: 0.24,
    work: { at: { p: [0, -0.16, 0] } } },
  { name: 'jammed', mirror: true, on: 'heelLock', shape: HANDLE_END, at: { p: [0, -0.1, 0], r: [2.8, 0, 0.18] },
    when: 'lost', delay: 0.24 },
  { name: 'dojoRope', shape: ROPE, delay: 0.18, breaks: true, bone: 'pelvis',
    car: { p: [0, 0.74, -2.53], r: [0, Math.PI, 0] }, bot: { p: [0, 0.32, 0.58] } },
  { name: 'streamer', mirror: true, on: 'dojoRope', shape: streamer, at: { p: [0.22, -0.1, 0.06] }, sway: 0.5,
    delay: 0.18 },
];

export const HELLBLOCK_SIGNS = { oni_kabuto: kabuto, iron_club: club, bull_dojo: dojo };
