// The cab: split wrap-round windscreen, flat face, doors and roof. Same format as trunk.js.
import { arc, box, lathe, loft, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

// The cab's front corner seen from above, from the middle of the nose round to the door: [x, z].
const CORNER = [[-0.47, 0.25], [-0.16, 0.235], [0.1, 0.18], [0.3, 0.07], [0.42, -0.1], [0.465, -0.3]];
const BACK = 0.43; // angle of the flat side that closes the corner off inside

/** A slab that follows the corner between two heights, swollen by `grow` and leaning back by `lean`. */
const corner = (color, low, high, grow = 0, lean = 0, extra = {}) => {
  const at = (y) => {
    const back = lean * (y + 0.4);
    const outline = CORNER.map(([x, z]) => {
      const out = Math.hypot(x + 0.47, z + 0.3) || 1;
      return [x + (grow * (x + 0.47)) / out, -(z + (grow * (z + 0.3)) / out - back)];
    });
    return [y, [...outline, [-0.47, -0.1 + back]]];
  };
  return loft(color, [at(low), at(high)], [0, 0, 0], { turn: [-UP, 0, 0], ...extra });
};

/** A strip of trim bent round the same corner. */
const trim = (color, y, thick, grow = 0.01, back = 0) => tube(color, CORNER.map(([x, z]) => {
  const out = Math.hypot(x + 0.47, z + 0.3) || 1;
  return [x + (grow * (x + 0.47)) / out, y, z + (grow * (z + 0.3)) / out - back];
}), thick, { sides: 6 });

const WINDSCREEN = [
  corner('glass', -0.38, 0.36, 0, 0.13),
  corner('body', -0.46, -0.36, 0.022, 0.13), corner('body', 0.33, 0.43, 0.02, 0.13),
  // A peaked visor sits over the glass like a heavy brow.
  corner('shade', 0.4, 0.44, 0.13, 0.13),
  trim('rubber', -0.355, 0.018, 0.012, 0.006), trim('rubber', 0.33, 0.018, 0.012, 0.095),
  trim('chrome', -0.41, 0.014, 0.03),
  box('body', [0.07, 0.8, 0.1], [-0.44, -0.01, 0.19], { turn: [-0.13, 0, 0] }),
  box('body', [0.1, 0.82, 0.09], [0.43, -0.01, -0.29], { turn: [-0.13, 0, 0] }),
  box('glass', [0.3, 0.6, 0.012], [-0.24, -0.01, 0.195], { decal: 'glare', cut: 0, turn: [-0.13, 0.05, 0] }),
  // Wiper set at a scowl.
  lathe('iron', [[0, 0.05], [0.03, 0.045], [0.045, 0], [0, 0]], 'z', [0.02, -0.4, 0.23], { sides: 10 }),
  tube('dark', [[0.02, -0.4, 0.27], [-0.02, -0.25, 0.26], [-0.06, -0.06, 0.24]], 0.012, { sides: 5 }),
  box('rubber', [0.56, 0.03, 0.02], [-0.06, -0.05, 0.225], { turn: [-0.1, 0.16, 0.5], cut: 0.005 }),
  box('steel', [0.4, 0.012, 0.03], [-0.06, -0.04, 0.24], { turn: [-0.1, 0.16, 0.5], cut: 0 }),
  // Ribbed lining, seen from behind on the robot's shoulder.
  box('dark', [1.0, 0.78, 0.05], [0.0, -0.02, -0.12], { turn: [0, BACK, 0] }),
  row(4, [0.2, 0, -0.09], box('iron', [0.05, 0.74, 0.04], [0.0, -0.02, -0.155], { turn: [0, BACK, 0] })),
  row(5, [0.09, 0, 0], rod('steel', [0.014, 0.014, 0.02, 'z', 6], [-0.22, 0.385, 0.2])),
];

const FACE = [
  corner('body', -0.19, 0.2), corner('shade', -0.27, -0.18, 0.03), corner('body', 0.15, 0.2, 0.02),
  trim('hazard', -0.225, 0.012, 0.034),
  // Headlight with a dented bowl and a wire guard.
  lathe('chrome', [[0.1, -0.08], [0.17, -0.06], [0.18, 0.02], [0.15, 0.05], [0.13, 0.01], [0.1, -0.02]], 'z',
    [0.02, 0.0, 0.24], { sides: 20 }),
  lathe('lamp', [[0, 0.045], [0.08, 0.036], [0.135, 0.005], [0.135, -0.02], [0, -0.03]], 'z', [0.02, 0.0, 0.24],
    { glow: true }),
  row(3, [0.075, 0, 0], box('iron', [0.012, 0.3, 0.012], [0.02, 0, 0.3], { cut: 0 })),
  row(2, [0, 0.12, 0], box('iron', [0.3, 0.012, 0.012], [0.02, 0, 0.294], { cut: 0 })),
  // Indicator on the corner, breather slots beside it.
  box('chrome', [0.13, 0.13, 0.04], [0.34, 0.06, 0.06], { turn: [0, 0.8, 0] }),
  box('amber', [0.1, 0.1, 0.03], [0.35, 0.06, 0.075], { turn: [0, 0.8, 0], glow: true }),
  row(4, [0, -0.032, 0], box('seam', [0.13, 0.014, 0.02], [0.345, -0.07, 0.052], { cut: 0, turn: [0, 0.8, 0] })),
  // Filler for the washer bottle, grab handle and tow eye.
  lathe('tank', [[0, 0.05], [0.04, 0.045], [0.05, 0], [0, 0]], 'z', [-0.27, 0.08, 0.24], { sides: 10 }),
  tube('chrome', [[-0.34, -0.1, 0.24], [-0.33, -0.1, 0.3], [-0.19, -0.1, 0.3], [-0.18, -0.1, 0.24]], 0.013,
    { sides: 6 }),
  ring('iron', [0.05, 0.016, 'x', 10], [0.05, -0.25, 0.22]),
  row(4, [0.17, 0, 0], rod('steel', [0.014, 0.014, 0.02, 'z', 6], [-0.12, 0.175, 0.248], { turn: [0, 0, 0] })),
  box('dark', [1.0, 0.42, 0.06], [0.0, -0.02, -0.12], { turn: [0, BACK, 0], cut: 0.01 }),
  row(3, [0.28, 0, -0.127], box('steel', [0.06, 0.36, 0.05], [0.0, -0.02, -0.16], { turn: [0, BACK, 0] })),
];

const WHEEL_ARCH = arc(-0.12, -0.73, 0.5, 20, 122, 6);

const DOOR = [
  plate('body', [[-0.4, 0.55], [0.34, 0.57], [0.4, 0.5], [0.4, -0.57], [0.36, -0.57], ...WHEEL_ARCH, [-0.4, -0.31]],
    [0.13, 0.025, 'x']),
  tube('shade', WHEEL_ARCH.map(([z, y]) => [0.07, y, z]), 0.034),
  // Side glass with a slider, a chrome frame and a very old rubber seal.
  plate('glass', [[-0.31, 0.06], [0.31, 0.06], [0.33, 0.44], [-0.31, 0.47]], [0.03, 0.006, 'x'], [0.065, 0, 0],
    { decal: 'glare' }),
  ...[[[-0.32, 0.05], [0.32, 0.05]], [[0.32, 0.05], [0.34, 0.45]], [[0.34, 0.45], [-0.32, 0.48]],
    [[-0.32, 0.48], [-0.32, 0.05]]].map((ends) => (
    tube('rubber', ends.map(([z, y]) => [0.075, y, z]), 0.018, { sides: 6 }))),
  box('chrome', [0.03, 0.4, 0.024], [0.075, 0.26, 0.02], { cut: 0.004 }),
  box('dark', [0.03, 0.05, 0.05], [0.09, 0.22, -0.04]),
  // City crest, panel gaps and hinges.
  rod('body', [0.15, 0.15, 0.02, 'x', 24], [0.068, -0.1, -0.08], { decal: 'guttermawSeal' }),
  box('seam', [0.014, 0.8, 0.012], [0.064, 0.12, 0.362], { cut: 0 }),
  box('seam', [0.014, 0.8, 0.012], [0.064, 0.12, -0.362], { cut: 0 }),
  row(2, [0, 0.5, 0], box('steel', [0.03, 0.08, 0.05], [0.07, 0.1, 0.37])),
  row(2, [0, 0.5, 0], rod('chrome', [0.012, 0.012, 0.1, 'y', 6], [0.085, 0.1, 0.362])),
  // Handle, lock and grab rail.
  box('seam', [0.012, 0.07, 0.16], [0.066, -0.06, -0.27], { cut: 0 }),
  box('chrome', [0.03, 0.024, 0.13], [0.085, -0.05, -0.27]),
  rod('chrome', [0.012, 0.012, 0.02, 'x', 8], [0.072, -0.12, -0.29]),
  tube('hazard', [[0.07, 0.42, -0.375], [0.12, 0.4, -0.375], [0.12, 0.02, -0.375], [0.07, 0, -0.375]], 0.014,
    { sides: 6 }),
  box('body', [0.012, 0.1, 0.17], [0.067, -0.12, 0.2], { decal: 'warning' }),
  box('shade', [0.024, 0.03, 0.7], [0.066, 0.005, 0]),
  // Door card, speaker and window winder, seen from inside the robot's legs.
  plate('leather', [[-0.36, 0.0], [0.36, 0.0], [0.36, -0.5], ...WHEEL_ARCH.map(([z, y]) => [z, y + 0.05]),
    [-0.36, -0.25]], [0.03, 0.005, 'x'], [-0.075, 0, 0]),
  rod('dark', [0.08, 0.08, 0.02, 'x', 14], [-0.095, -0.1, 0.18]), ring('steel', [0.08, 0.008, 'x', 14],
    [-0.1, -0.1, 0.18]),
  rod('chrome', [0.03, 0.03, 0.03, 'x', 8], [-0.1, -0.08, -0.14]),
];

const ROOF_EDGE = (half, drop) => [[-0.48, -0.05], [half, -0.05 - drop], [half - 0.01, 0.005 - drop],
  [half - 0.09, 0.05 - drop], [-0.48, 0.065 - drop]];

const ROOF = [
  loft('body', [[-0.62, ROOF_EDGE(0.47, 0)], [0.42, ROOF_EDGE(0.47, 0)], [0.6, ROOF_EDGE(0.42, 0.02)],
    [0.66, ROOF_EDGE(0.36, 0.05)]]),
  row(5, [0, 0, 0.2], box('shade', [0.62, 0.025, 0.05], [0.0, 0.065, -0.14])),
  // Marker lamps along the front edge.
  row(2, [0.3, 0, 0], box('chrome', [0.13, 0.05, 0.08], [0.1, 0.065, 0.5])),
  row(2, [0.3, 0, 0], box('amber', [0.1, 0.035, 0.03], [0.1, 0.066, 0.542], { glow: true })),
  // Hatch, grab rail and a stubby horn.
  box('tank', [0.34, 0.04, 0.36], [0.16, 0.08, 0.16]), box('iron', [0.18, 0.03, 0.03], [0.16, 0.11, 0.06]),
  row(2, [0.26, 0, 0], rod('steel', [0.02, 0.02, 0.06, 'x', 8], [0.16, 0.1, -0.02])),
  tube('chrome', [[0.4, 0.04, -0.5], [0.41, 0.13, -0.48], [0.41, 0.13, 0.26], [0.4, 0.04, 0.3]], 0.016, { sides: 6 }),
  lathe('brass', [[0, -0.18], [0.03, -0.18], [0.03, 0.06], [0.05, 0.12], [0.09, 0.18], [0.075, 0.18], [0.02, 0.1],
    [0, 0.1]], 'z', [-0.06, 0.13, 0.36], { sides: 12 }),
  row(6, [0, 0, 0.2], rod('steel', [0.013, 0.013, 0.02, 'x', 6], [0.465, -0.02, -0.1])),
  // Headlining and ribs underneath.
  box('dark', [0.84, 0.05, 1.12], [-0.02, -0.07, -0.02], { cut: 0.01 }),
  row(4, [0, 0, 0.27], box('iron', [0.8, 0.04, 0.05], [-0.02, -0.1, -0.02])),
  twin(tube('cable', [[0.2, -0.11, -0.5], [0.26, -0.12, 0], [0.18, -0.11, 0.48]], 0.014, { sides: 5 })),
];

export const CAB_PARTS = [
  { name: 'windscreen', mirror: true, shape: WINDSCREEN, car: { p: [0.5, 1.36, 1.86] },
    bone: 'upperArm', bot: { p: [0.14, 0.06, 0.06], r: [-0.15, 0.75, -0.35] }, delay: 0.06 },
  { name: 'face', mirror: true, shape: FACE, car: { p: [0.5, 0.78, 1.85] },
    bone: 'chest', bot: { p: [0.74, -0.14, 0.42], r: [-0.62, 0.3, 0] }, delay: 0.04 },
  { name: 'door', mirror: true, shape: DOOR, car: { p: [0.96, 1.13, 1.14] },
    bone: 'thigh', bot: { p: [0.27, -0.3, 0.02], r: [0.12, 0, 0.06] }, delay: 0.16 },
  { name: 'roof', mirror: true, shape: ROOF, car: { p: [0.5, 1.79, 1.36] },
    bone: 'chest', bot: { p: [0.74, 0.62, -0.44], r: [-0.55, 0, -0.42] }, delay: 0.1 },
];
