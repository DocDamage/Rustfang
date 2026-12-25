// The cabin: windscreen, dash, doors, the front roof that becomes the hood, landau quarters and the tail doors.
// Same format as nose.js.
import { box, lathe, loft, orbit, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { aim } from './place.js';
import { pointedArch } from './shapes.js';

const cowl = (half, crown) => [[-half, -0.42], [half, -0.42], [half, -0.24], [half * 0.7, crown - 0.05], [0, crown],
  [-half * 0.7, crown - 0.05], [-half, -0.24]];

const WINDSCREEN = [
  // The scuttle below the glass, with vents and two wipers.
  loft('body', [[-0.12, cowl(0.68, -0.13)], [0.02, cowl(0.62, -0.14)], [0.13, cowl(0.54, -0.16)]]),
  row(9, [0.07, 0, 0], box('seam', [0.04, 0.012, 0.07], [0, -0.128, 0.07], { cut: 0, turn: [0.1, 0, 0] })),
  // Two flat panes meet at a pillar.
  twin(box('glass', [0.58, 0.36, 0.035], [0.3, 0.03, 0.0], { decal: 'glare', turn: [0, 0.14, 0] }),
    box('body', [0.07, 0.44, 0.09], [0.62, 0.03, -0.06], { turn: [0, 0.14, 0] }),
    box('chrome', [0.6, 0.022, 0.05], [0.3, -0.15, 0.012], { turn: [0, 0.14, 0] }),
    box('chrome', [0.6, 0.022, 0.05], [0.3, 0.21, 0.012], { turn: [0, 0.14, 0] }),
    tube('black', [[0.1, -0.15, 0.06], [0.22, -0.02, 0.05], [0.34, 0.1, 0.035]], 0.009, { sides: 4 }),
    box('rubber', [0.014, 0.2, 0.014], [0.3, 0.06, 0.036], { cut: 0, turn: [0, 0, -0.9] })),
  box('chrome', [0.03, 0.4, 0.05], [0, 0.03, 0.045], { cut: 0.01 }),
  box('dark', [1.16, 0.34, 0.04], [0, 0.03, -0.09]),
];

const DASH = [
  box('wood', [1.1, 0.22, 0.14], [0, 0, 0], { cut: 0.04 }),
  box('black', [0.62, 0.13, 0.02], [0, 0.01, -0.075], { decal: 'dials' }),
  box('black', [0.62, 0.13, 0.02], [0, 0.01, 0.075], { decal: 'dials' }),
  row(5, [0.09, 0, 0], rod('cream', [0.014, 0.014, 0.03, 'z', 8], [0, -0.085, 0.075])),
  // Column gear change and a wheel big enough for a bus.
  rod('iron', [0.028, 0.028, 0.34, 'z', 8], [0.3, 0.0, -0.18], { turn: [0.4, 0, 0] }),
  ring('black', [0.19, 0.016, 'z', 24], [0.3, 0.07, -0.33], { turn: [0.4, 0, 0] }),
  box('chrome', [0.36, 0.022, 0.014], [0.3, 0.07, -0.33], { turn: [0.4, 0, 0.3], cut: 0.004 }),
  rod('chrome', [0.045, 0.045, 0.03, 'z', 12], [0.3, 0.07, -0.33], { turn: [0.4, 0, 0] }),
  // Plastic saint and a dangling air freshener.
  box('cream', [0.03, 0.08, 0.025], [-0.32, 0.145, 0], { taper: [0.5, 0.6, 0] }),
  lathe('cream', [[0, 0.04], [0.016, 0.03], [0.018, 0.01], [0, 0]], 'y', [-0.32, 0.18, 0], { sides: 8 }),
  twin(box('brass', [0.05, 0.16, 0.12], [0.52, 0, 0])),
];

const DOOR = [
  plate('body', [[-0.42, -0.3], [0.36, -0.3], [0.42, -0.22], [0.42, 0.22], [-0.42, 0.22]], [0.07, 0.02, 'x']),
  // Window: opaque old glass in a chrome frame.
  box('glass', [0.03, 0.44, 0.72], [-0.012, 0.47, 0.01], { decal: 'glare', cut: 0 }),
  ...[[0.72, 0.8, 0.05], [0.235, 0.84, 0.035]].map(([y, long, tall]) => (
    box('body', [0.06, tall, long], [-0.005, y, 0], { cut: 0.012 }))),
  ...[-0.395, 0.395].map((z) => box('body', [0.06, 0.5, 0.055], [-0.005, 0.48, z], { cut: 0.012 })),
  ...[[0.262, 0.72, 0], [0.69, 0.72, 0]].map(([y, long]) => box('chrome', [0.066, 0.014, long], [0, y, 0],
    { cut: 0.004 })),
  box('chrome', [0.066, 0.43, 0.014], [0, 0.47, 0.2], { cut: 0.004 }),
  // Black coach line, sweeping moulding, handle, hinges and a cross for luck.
  box('black', [0.016, 0.018, 0.8], [0.034, 0.17, 0], { cut: 0 }), box('chrome', [0.03, 0.03, 0.83], [0.036, 0.2, 0]),
  tube('black', [[0.036, 0.1, 0.38], [0.038, -0.1, 0.2], [0.038, -0.2, -0.1], [0.036, -0.22, -0.38]], 0.012,
    { sides: 4 }),
  box('chrome', [0.03, 0.028, 0.15], [0.066, 0.12, -0.3], { cut: 0.01 }),
  rod('chrome', [0.012, 0.012, 0.04, 'x', 6], [0.05, 0.12, -0.24]),
  row(2, [0, 0.32, 0], rod('chrome', [0.02, 0.02, 0.08, 'y', 8], [0.042, -0.04, 0.42])),
  box('body', [0.012, 0.17, 0.17], [0.036, -0.02, -0.18], { decal: 'pallbearerStickers' }),
  row(6, [0, 0, 0.14], rod('steel', [0.012, 0.012, 0.02, 'x', 6], [0.036, -0.265, 0])),
  // Buttoned plum trim inside.
  box('satin', [0.03, 0.44, 0.74], [-0.045, -0.04, 0]), rod('chrome', [0.03, 0.03, 0.03, 'x', 8], [-0.07, 0.05, 0.1]),
  box('leather', [0.05, 0.05, 0.36], [-0.075, 0.08, -0.1]),
];

// Roof height across half its width, falling away at the gutter.
const ROOF = [[0, 0.052], [0.17, 0.047], [0.35, 0.034], [0.54, 0.008], [0.65, -0.05], [0.7, -0.12], [0.7, -0.16]];
const roofRow = (drop = 0, wide = 1) => [...ROOF.map(([x, y]) => [x * wide, y - drop]),
  ...[...ROOF].reverse().map(([x, y]) => [Math.max(0, x * wide - 0.035), y - 0.045 - drop])];
const liningRow = (drop) => [...ROOF.map(([x, y]) => [Math.max(0.006, x - 0.05), y - 0.05 - drop]),
  ...[...ROOF].reverse().map(([x, y]) => [Math.max(0.006, x - 0.075), y - 0.065 - drop])];

// Half the roof over the front seats. The two halves lean together over the robot's head as a deep hood.
const HOOD = [
  loft('body', [[-0.5, roofRow()], [0.1, roofRow()], [0.38, roofRow(0.02, 0.985)], [0.52, roofRow(0.075, 0.95)]]),
  loft('seam', [[-0.49, liningRow(0)], [0.36, liningRow(0.02)], [0.5, liningRow(0.07)]]),
  // A peaked visor: the point that hangs over his brow.
  plate('body', [[0.02, 0.42], [0.6, 0.42], [0.62, 0.52], [0.3, 0.6], [0.02, 0.73]], [0.04, 0.012, 'y'], [0, -0.035, 0],
    { turn: [0.12, 0, -0.04] }),
  tube('black', [[0.03, -0.1, 0.72], [0.3, -0.1, 0.6], [0.6, -0.125, 0.52]], 0.018, { sides: 5 }),
  // Centre seam, drip gutter, coach lines, bolts and a row of clearance lamps.
  box('chrome', [0.03, 0.025, 0.98], [0.012, 0.055, -0.02], { cut: 0.007 }),
  tube('chrome', [[0.705, -0.15, -0.49], [0.705, -0.15, 0.1], [0.695, -0.165, 0.36], [0.67, -0.22, 0.5]], 0.018),
  box('black', [0.014, 0.012, 0.96], [0.36, 0.034, -0.02], { cut: 0, turn: [0, 0, -0.1] }),
  box('black', [0.42, 0.012, 0.014], [0.19, 0.047, -0.42], { cut: 0, turn: [0, 0, -0.06] }),
  row(5, [0, 0, 0.18], rod('steel', [0.013, 0.013, 0.02, 'y', 6], [0.43, 0.025, -0.1])),
  ...[0.16, 0.44].map((x) => lathe('chrome', [[0, 0.035], [0.02, 0.03], [0.03, 0], [0, 0]], 'y',
    [x, 0.022 - x * 0.06, 0.4], { sides: 8 })),
  box('body', [0.7, 0.14, 0.012], [0.2, 0.05, -0.08],
    { decal: 'pallbearerFiligree', turn: [-Math.PI / 2, 0, 1.57], cut: 0 }),
  // Dark facing on the back edge: it frames the skull once this is a hood.
  plate('black', [[0, -0.035], [0, 0.03], [0.17, 0.026], [0.35, 0.013], [0.54, -0.014], [0.635, -0.07], [0.68, -0.17]],
    [0.016, 0, 'z'], [0, 0, -0.506]),
  // Half a curtain behind the driver. It closes the hood behind the skull.
  plate('grape', [[0.01, 0.0], [0.62, -0.06], [0.67, -0.17], [0.47, -0.42], [0.3, -0.27]], [0.03, 0.006, 'z'],
    [0, -0.03, 0.02]),
  ...[0.16, 0.28, 0.4, 0.52].map((x) => box('plum', [0.03, 0.2 + x * 0.12, 0.05], [x, -0.1 - x * 0.18, 0.0],
    { turn: [0, 0, 0.2], cut: 0.01 })),
];

// Blind quarter panel with the S-shaped iron every hearse wears.
const LANDAU = [
  box('leather', [0.07, 0.46, 0.56], [0, 0, 0], { cut: 0.025 }),
  box('black', [0.085, 0.03, 0.58], [0, 0.235, 0]), box('black', [0.085, 0.03, 0.58], [0, -0.235, 0]),
  ...[-0.28, 0.28].map((z) => box('body', [0.09, 0.5, 0.05], [0, 0, z], { cut: 0.014 })),
  tube('chrome', [[0.06, 0.1, -0.1], [0.065, 0.16, -0.16], [0.065, 0.17, -0.06], [0.07, 0.06, 0.0], [0.07, 0, 0],
    [0.07, -0.06, 0], [0.065, -0.17, 0.06], [0.065, -0.16, 0.16], [0.06, -0.1, 0.1]], 0.018, { sides: 5 }),
  lathe('chrome', [[0, 0.04], [0.025, 0.035], [0.045, 0.01], [0.045, 0], [0, 0]], 'x', [0.05, 0, 0], { sides: 12 }),
  ...[[0.1, -0.1], [-0.1, 0.1]].map(([y, z]) => rod('chrome', [0.028, 0.028, 0.03, 'x', 10], [0.055, y, z])),
  ...[[0.18, 0.18], [-0.18, -0.18], [0.18, -0.2], [-0.18, 0.2]].map(([y, z]) => rod('brass',
    [0.013, 0.013, 0.02, 'x', 6], [0.04, y, z])),
  box('dark', [0.04, 0.4, 0.46], [-0.05, 0, 0]),
  // Lower quarter, down to the tail lamps.
  box('body', [0.06, 0.34, 0.26], [0, -0.4, -0.18], { cut: 0.014 }),
  box('black', [0.066, 0.24, 0.012], [0, -0.4, -0.26], { cut: 0 }),
  row(2, [0, 0.24, 0], rod('steel', [0.013, 0.013, 0.02, 'x', 6], [0.032, -0.4, -0.12])),
];

// A carriage lamp. It swings from the belt once he is on his feet.
const LANTERN = [
  ring('brass', [0.04, 0.009, 'x', 12], [0, -0.02, 0]),
  lathe('brass', [[0, 0.02], [0.02, 0], [0.03, -0.03], [0.1, -0.08], [0.11, -0.1], [0, -0.1]], 'y', [0, -0.03, 0],
    { sides: 8 }),
  box('amber', [0.11, 0.17, 0.11], [0, -0.22, 0], { glow: true, taper: [1.25, 1.25, 0] }),
  orbit(4, 'y', box('black', [0.018, 0.2, 0.018], [0.062, -0.22, 0.062], { cut: 0.004 })),
  orbit(4, 'y', box('black', [0.014, 0.012, 0.13], [0.07, -0.21, 0], { cut: 0 })),
  box('brass', [0.16, 0.025, 0.16], [0, -0.32, 0]), box('brass', [0.18, 0.02, 0.18], [0, -0.125, 0]),
  lathe('brass', [[0, 0], [0.05, 0], [0.03, -0.04], [0.035, -0.06], [0.01, -0.1], [0, -0.12]], 'y', [0, -0.33, 0],
    { sides: 8 }),
  box('chrome', [0.1, 0.02, 0.03], [-0.07, -0.02, 0]), box('chrome', [0.02, 0.1, 0.05], [-0.115, -0.02, 0]),
];

const doorway = pointedArch(0.5, 0.0, 0.2, 0.44, 5).slice(0, 7);

// One leaf of the tail doors, with half a pointed window you can see the coffin through.
const TAIL_DOOR = [
  plate('body', [[0.6, 0], [0.6, 0.47], [0.02, 0.47], ...[...doorway].reverse().map(([x, y]) => [x + 0.02, y])],
    [0.055, 0.012, 'z']),
  // Gable above the arch, up to the roof.
  plate('body', [[0.02, 0.46], [0.65, 0.46], [0.65, 0.56], [0.5, 0.62], [0.02, 0.65]], [0.05, 0.012, 'z']),
  box('black', [0.5, 0.012, 0.012], [0.29, 0.52, -0.026], { cut: 0 }),
  lathe('chrome', [[0, 0.03], [0.03, 0.02], [0.04, 0], [0, 0]], 'z', [0.08, 0.58, -0.024],
    { sides: 8, turn: [Math.PI, 0, 0] }),
  tube('chrome', doorway.map(([x, y]) => [x + 0.02, y, -0.03]), 0.013, { sides: 5 }),
  box('body', [0.59, 0.5, 0.055], [0.305, -0.24, 0], { cut: 0.014 }),
  box('black', [0.014, 0.44, 0.07], [0.02, 0.22, 0], { cut: 0 }),
  box('chrome', [0.6, 0.022, 0.07], [0.305, 0.0, 0], { cut: 0.006 }),
  box('black', [0.45, 0.33, 0.01], [0.3, -0.25, -0.026], { cut: 0 }),
  box('body', [0.42, 0.3, 0.014], [0.3, -0.25, -0.03], { cut: 0.005 }),
  box('shade', [0.05, 0.22, 0.014], [0.3, -0.25, -0.04]), box('shade', [0.15, 0.05, 0.014], [0.3, -0.2, -0.04]),
  row(2, [0, 0.62, 0], rod('chrome', [0.022, 0.022, 0.1, 'y', 8], [0.6, 0.0, -0.02])),
  box('chrome', [0.03, 0.15, 0.03], [0.06, -0.1, -0.05], { cut: 0.01 }),
  // A gathered blind tied back at the hinge side.
  loft('plum', [[-0.004, [[0.36, 0.02], [0.44, 0.02], [0.44, 0.2], [0.3, 0.42], [0.2, 0.44], [0.33, 0.2]]],
    [0.03, [[0.36, 0.02], [0.46, 0.02], [0.45, 0.22], [0.32, 0.43], [0.18, 0.45], [0.32, 0.2]]]], [0.03, 0, 0.01]),
  box('satin', [0.5, 0.42, 0.03], [0.3, -0.25, 0.04]),
  // The corner post the door hangs from.
  lathe('body', [[0, 0.63], [0.055, 0.62], [0.06, 0.55], [0.04, 0.52], [0.045, 0.1], [0.062, 0.05], [0.062, -0.05],
    [0.045, -0.1], [0.04, -0.5], [0.06, -0.54], [0.06, -0.62], [0, -0.63]], 'y', [0.655, -0.13, 0.02], { sides: 9 }),
  ...[0.56, 0.07, -0.07, -0.57].map((y) => rod('chrome', [0.066, 0.066, 0.02, 'y', 9], [0.655, y - 0.13, 0.02])),
  row(4, [0.14, 0, 0], rod('steel', [0.012, 0.012, 0.02, 'z', 6], [0.3, -0.46, -0.03])),
];

const TENT = 0.72; // how steeply the hood's two halves lean together

export const CABIN_PARTS = [
  { name: 'windscreen', shape: WINDSCREEN, car: { p: [0, 1.42, 0.86], r: [-0.12, 0, 0] },
    bone: 'chest', bot: { p: [0, 0.46, -0.3], r: [-0.55, Math.PI, 0] }, delay: 0.08 },
  { name: 'dash', shape: DASH, car: { p: [0, 1.12, 0.62] },
    bone: 'chest', bot: { p: [0, 0.52, 0.14], r: [0.1, 0, 0] }, delay: 0.1 },
  { name: 'door', mirror: true, shape: DOOR, car: { p: [0.7, 0.8, 0.4] },
    bone: 'pelvis', bot: { p: [0.52, -0.44, 0.06], r: [0, 0.05, 0.08] }, delay: 0.18 },
  { name: 'hood', mirror: true, shape: HOOD, car: { p: [0, 1.71, 0.5] },
    bone: 'head', bot: { p: [0.0, 0.69, -0.14], r: aim([-0.05, 0.08, -1], [-Math.sin(TENT), Math.cos(TENT), 0]) },
    delay: 0.02 },
  { name: 'landau', mirror: true, shape: LANDAU, car: { p: [0.7, 1.24, -2.23] },
    bone: 'upperArm', bot: { p: [0.16, -0.36, 0], r: [0, 0, 0] }, delay: 0.12 },
  { name: 'lantern', mirror: true, shape: LANTERN, sway: 0.5, car: { p: [0.86, 1.42, -0.06] },
    bone: 'pelvis', bot: { p: [0.62, -0.12, 0.2] }, delay: 0.16 },
  { name: 'tailDoor', mirror: true, shape: TAIL_DOOR, car: { p: [0, 1.04, -2.58] },
    bone: 'chest', bot: { p: [0.5, -0.12, 0.28], r: aim([-1, 0, 0], [0, 1, 0]) }, delay: 0.2 },
];
