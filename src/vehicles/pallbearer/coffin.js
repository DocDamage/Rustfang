// The passenger's things: coffin, the three-part lid that makes the scythe blade, the roof rails that make its
// shaft, the wreath and the candles. Same format as nose.js.
import { letters } from '../../parts/letters.js';
import { box, lathe, orbit, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { aim } from './place.js';

const UP = Math.PI / 2;

// Half widths along the coffin, head first: [distance from the head, half width].
const OUTLINE = [[0, 0.19], [0.5, 0.3], [0.62, 0.293], [1.3, 0.225], [1.62, 0.18], [1.86, 0.1], [2.05, 0.006]];

/** The coffin's outline between two distances, grown by `extra` and moved so `from` sits at z = 0. */
function slab(from, to, extra = 0) {
  const inside = OUTLINE.filter(([s]) => s >= from - 0.001 && s <= to + 0.001);
  const at = ([s, half]) => [Math.max(0.004, half + extra), s - from];
  const right = inside.map(at);
  if (to > 2) right[right.length - 1][1] += extra * 1.6;
  return [...right, ...right.map(([x, z]) => [-x, z]).reverse()];
}

const COFFIN = [
  plate('wood', slab(0, 2.05), [0.06, 0.012, 'y'], [0, -0.13, -1.0]),
  // Sides, one board for every bend.
  twin(...OUTLINE.slice(0, -1).flatMap(([s, half], i) => {
    if (s === 0.62) return [];
    const [s2, half2] = OUTLINE[i + 1][0] === 0.62 ? OUTLINE[i + 2] : OUTLINE[i + 1];
    const long = Math.hypot(s2 - s, half2 - half);
    const turn = Math.atan2(half2 - half, s2 - s);
    const middle = [(half + half2) / 2, 0, (s + s2) / 2 - 1.0];
    return [box('wood', [0.04, 0.28, long + 0.02], middle, { turn: [0, turn, 0], cut: 0.008 }),
      box('chrome', [0.05, 0.02, long], [middle[0] + 0.004, 0.12, middle[2]], { turn: [0, turn, 0], cut: 0 }),
      box('brass', [0.05, 0.016, long], [middle[0] + 0.004, -0.09, middle[2]], { turn: [0, turn, 0], cut: 0 })];
  }),
  // Swinging handles for six reluctant friends.
  ...[-0.62, -0.1, 0.36].flatMap((z) => {
    const x = z < -0.4 ? 0.3 : z < 0 ? 0.275 : 0.22;
    return [tube('brass', [[x, 0.05, z - 0.11], [x + 0.055, 0.0, z - 0.09], [x + 0.055, 0.0, z + 0.09],
      [x, 0.05, z + 0.11]], 0.013, { sides: 4 }), row(2, [0, 0, 0.22],
      box('brass', [0.02, 0.06, 0.05], [x, 0.05, z], { cut: 0 }))];
  })),
  box('wood', [0.38, 0.28, 0.04], [0, 0, -1.0]),
  // Buttoned lining, a pillow, and a notice for the next customer.
  plate('satin', slab(0.03, 1.95, -0.035), [0.05, 0.012, 'y'], [0, -0.085, -0.97]),
  twin(box('satin', [0.045, 0.17, 0.98], [0.225, 0.0, 0.0], { turn: [0, -0.1, 0] })),
  box('cream', [0.34, 0.09, 0.24], [0, -0.03, -0.83], { cut: 0.035 }),
  box('cream', [0.38, 0.34, 0.03], [0, -0.02, -0.42], { decal: 'pallbearerSign', turn: [-UP, 0, 0] }),
  twin(tube('cable', [[0.15, -0.02, -0.58], [0.1, 0.0, -0.66], [0.0, 0.02, -0.7]], 0.008, { sides: 4 })),
  // Somebody left their boots.
  twin(box('black', [0.09, 0.1, 0.1], [0.07, -0.02, 0.52], { cut: 0.025 }),
    box('black', [0.09, 0.17, 0.09], [0.07, 0.02, 0.6], { cut: 0.025 }),
    box('shade', [0.095, 0.02, 0.2], [0.07, -0.02, 0.655], { turn: [UP, 0, 0], cut: 0.004 })),
];

/** One lame of the lid. Its polished rim is the cutting edge. */
const lame = (from, to, extras) => [
  plate('chrome', slab(from, to, 0.055), [0.022, 0.009, 'y']),
  plate('body', slab(from, to, 0.012), [0.07, 0.016, 'y']),
  plate('body', slab(from, to, -0.075), [0.1, 0.018, 'y']),
  plate('black', slab(from, to, -0.062), [0.076, 0, 'y']),
  extras,
];

const LID_HEAD = lame(0, 0.62, [
  row(2, [0, 0, 0.3], rod('brass', [0.024, 0.024, 0.16, 'y', 8], [0, 0, 0.34])),
  // A plain cross on top, and the clamp that takes the shaft.
  box('brass', [0.035, 0.12, 0.3], [0, 0, 0.34], { cut: 0.008 }),
  box('brass', [0.16, 0.12, 0.035], [0, 0, 0.27], { cut: 0.008 }),
  box('iron', [0.24, 0.13, 0.12], [0, 0, 0.05], { cut: 0.02 }),
  twin(rod('chrome', [0.02, 0.02, 0.15, 'y', 6], [0.08, 0, 0.05]),
    rod('steel', [0.014, 0.014, 0.12, 'y', 6], [0.23, 0, 0.45])),
]);

const LID_MIDDLE = lame(0.62, 1.3, [
  box('body', [0.6, 0.17, 0.012], [0.0, 0.05, 0.33], { decal: 'pallbearerMotto', turn: [-UP, 0, -UP], cut: 0 }),
  box('body', [0.6, 0.17, 0.012], [0.0, -0.05, 0.33], { decal: 'pallbearerMotto', turn: [UP, 0, UP], cut: 0 }),
  twin(row(3, [-0.03, 0, 0.27], rod('steel', [0.014, 0.014, 0.12, 'y', 6], [0.2, 0, 0.32]))),
  rod('iron', [0.05, 0.05, 0.14, 'y', 12], [0, 0, 0.02]), rod('chrome', [0.026, 0.026, 0.16, 'y', 8], [0, 0, 0.02]),
]);

const LID_FOOT = lame(1.3, 2.05, [
  rod('iron', [0.045, 0.045, 0.14, 'y', 12], [0, 0, 0.03]), rod('chrome', [0.024, 0.024, 0.16, 'y', 8], [0, 0, 0.03]),
  twin(row(2, [-0.035, 0, 0.2], rod('steel', [0.013, 0.013, 0.12, 'y', 6], [0.13, 0, 0.22]))),
  row(3, [0, 0, 0.1], box('brass', [0.12, 0.112, 0.014], [0, 0, 0.36], { taper: [1, 1, 0], cut: 0.003 })),
]);

const foot = (z) => [box('iron', [0.05, 0.09, 0.07], [0, -0.05, z], { taper: [0.7, 0.8, 0] }),
  rod('chrome', [0.014, 0.014, 0.07, 'x', 6], [0, -0.03, z])];

// Two roof rails join end to end. The lower one is the sleeve he grips.
const SHAFT_LOW = [
  rod('wood', [0.045, 0.05, 2.4, 'z', 12]), foot(-1.1), foot(1.08),
  ...[-1.18, -0.5, 0.75, 1.18].map((z) => rod('chrome', [0.056, 0.056, 0.05, 'z', 12], [0, 0, z])),
  lathe('iron', [[0.05, 0], [0.056, -0.06], [0.016, -0.17], [0, -0.17], [0, 0]], 'z', [0, 0, -1.2], { sides: 10 }),
  // Cord grip and a string of keepsakes.
  row(13, [0, 0, 0.04], rod('black', [0.057, 0.057, 0.024, 'z', 8], [0, 0, 0.98])),
  tube('cable', [[0.04, 0, 0.32], [0.09, -0.05, 0.36], [0.08, -0.12, 0.34]], 0.008, { sides: 4 }),
  lathe('brass', [[0, 0.02], [0.035, 0.012], [0.035, -0.012], [0, -0.02]], 'x', [0.08, -0.15, 0.34], { sides: 10 }),
];

const SHAFT_HIGH = [
  rod('wood', [0.038, 0.04, 2.4, 'z', 12]), foot(-1.05), foot(0.8),
  ...[-1.17, -0.3, 0.45, 1.14].map((z) => rod('chrome', [0.049, 0.049, 0.05, 'z', 12], [0, 0, z])),
  // The iron hand that holds the blade.
  box('iron', [0.12, 0.14, 0.2], [0, 0, 1.12], { cut: 0.025 }), rod('chrome', [0.03, 0.03, 0.17, 'x', 8], [0, 0, 1.12]),
  lathe('brass', [[0.04, 0], [0.05, 0.03], [0.03, 0.09], [0.02, 0.11], [0, 0.17], [0, 0]], 'z', [0, 0, 1.01],
    { sides: 8 }),
  tube('steel', [[0, 0.04, 0.6], [0.02, 0.14, 0.82], [0, 0.05, 1.04]], 0.014, { sides: 5 }),
];

const leaf = (r, tilt, color) => box(color, [0.13, 0.018, 0.05], [0, r, 0.02], { turn: [0.3, tilt, 0.5], cut: 0,
  taper: [0.4, 0.3, 0] });

const WREATH = [
  ring('moss', [0.24, 0.05, 'z', 18]),
  orbit(17, 'z', leaf(0.29, 0.5, 'moss')), orbit(15, 'z', leaf(0.2, -0.6, 'moss'), 0.2),
  orbit(13, 'z', leaf(0.25, 0.2, 'spring'), 0.35),
  orbit(7, 'z', lathe('rose', [[0, 0.09], [0.026, 0.08], [0.046, 0.05], [0.03, 0.02], [0, 0.02]], 'z', [0, 0.245, 0],
    { sides: 7 }), 0.3),
  // The ribbon has faded.
  box('grape', [0.62, 0.075, 0.012], [0, -0.02, 0.07], { turn: [0, 0, 0.5] }),
  twin(box('grape', [0.07, 0.24, 0.012], [0.07, -0.34, 0.05], { turn: [0, 0, 0.25], taper: [0.8, 1, 0] })),
  // Luggage rack hoops it is wired to.
  twin(rod('chrome', [0.013, 0.013, 0.94, 'y', 6], [0.16, 0, -0.06])),
  rod('chrome', [0.013, 0.013, 0.6, 'x', 6], [0, 0.42, -0.06]),
  rod('chrome', [0.013, 0.013, 0.6, 'x', 6], [0, -0.42, -0.06]),
];

// Rear number plate. It hangs in the middle of the wreath once he is up.
const LATE_PLATE = [
  box('black', [0.4, 0.17, 0.03], [0, 0, 0], { cut: 0.01 }),
  box('cream', [0.37, 0.14, 0.02], [0, 0, 0.012], { cut: 0.005 }),
  letters('black', 'LATE', 0.085, [0, 0, 0.027]),
  twin(rod('steel', [0.01, 0.01, 0.02, 'z', 6], [0.168, 0.052, 0.024])),
  box('chrome', [0.3, 0.03, 0.05], [0, 0.1, -0.005], { cut: 0.008 }),
  box('iron', [0.12, 0.08, 0.06], [0, 0, -0.04], { cut: 0 }),
];

const candle = (x, z, tall, r) => [
  rod('wax', [r, r * 1.08, tall, 'y', 9], [x, tall / 2, z]),
  // Wax has run down one side.
  ...[0.4, 2.8].map((a, i) => rod('wax', [r * 0.3, r * 0.16, tall * (0.5 - i * 0.1), 'y', 5],
    [x + Math.sin(a) * r, tall * (0.72 + i * 0.03), z + Math.cos(a) * r])),
  rod('black', [0.004, 0.004, 0.03, 'y', 4], [x, tall + 0.012, z]),
  lathe('flame', [[0, 0.1], [0.012, 0.06], [0.022, 0.025], [0.012, 0], [0, -0.004]], 'y', [x, tall + 0.022, z],
    { glow: true, sides: 7 }),
];

const CANDLES = [
  lathe('brass', [[0, 0.02], [0.17, 0.02], [0.19, 0.04], [0.19, 0.015], [0.12, 0], [0.05, -0.04], [0, -0.04]], 'y',
    [0, 0, 0], { sides: 14 }),
  lathe('wax', [[0, 0.05], [0.1, 0.045], [0.15, 0.02], [0, 0.02]], 'y', [0, 0, 0], { sides: 9 }),
  candle(0, 0.02, 0.26, 0.042), candle(0.085, -0.04, 0.17, 0.036), candle(-0.085, -0.03, 0.2, 0.036),
  candle(0.03, -0.1, 0.12, 0.032), candle(-0.03, 0.105, 0.1, 0.034),
];

// The scythe lives in the right hand: shaft along the hand's own Z, blade swept forward and in across the body.
const GRIP = [0, -0.2, 0];
const TOP = 2.32; // shaft end above the grip
const SWEEP = [Math.sin(0.4), -Math.cos(0.4)]; // [toward the body, forward]
const EDGE = [SWEEP[1], -SWEEP[0], 0]; // across the blade's flat

/** A blade lame starting `out` metres from the shaft and `rise` above its end, climbing at `angle`. */
function lameAt(out, rise, angle, lift) {
  const level = Math.cos(angle);
  return { p: [GRIP[0] + SWEEP[0] * out + EDGE[0] * lift, GRIP[1] + SWEEP[1] * out + EDGE[1] * lift,
    GRIP[2] + TOP + rise], r: aim([SWEEP[0] * level, SWEEP[1] * level, Math.sin(angle)], EDGE) };
}

const LID = 1.28; // height of the lid on the car
const FEET_FIRST = [0, 0, 0];

export const COFFIN_PARTS = [
  { name: 'coffin', shape: COFFIN, car: { p: [0, 1.06, -1.3] },
    bone: 'chest', bot: { p: [0, -0.32, -0.53], r: aim([0, -1, 0.08], [0, -0.08, -1]) }, delay: 0.1 },
  { name: 'lidHead', shape: LID_HEAD, car: { p: [0, LID, -2.3], r: FEET_FIRST },
    bone: 'handR', bot: lameAt(0.02, 0.0, 0.3, 0), delay: 0.2 },
  { name: 'lidMiddle', shape: LID_MIDDLE, car: { p: [0, LID, -1.68], r: FEET_FIRST },
    bone: 'handR', bot: lameAt(0.56, 0.17, -0.06, 0.03), delay: 0.23 },
  { name: 'lidFoot', shape: LID_FOOT, car: { p: [0, LID, -1.0], r: FEET_FIRST },
    bone: 'handR', bot: lameAt(1.18, 0.12, -0.46, 0), delay: 0.26 },
  { name: 'shaftLow', shape: SHAFT_LOW, car: { p: [0.5, 1.83, -0.95] },
    bone: 'handR', bot: { p: [0, -0.2, -1.12], r: [0, 0, 0] }, delay: 0.16 },
  { name: 'shaftHigh', shape: SHAFT_HIGH, car: { p: [-0.5, 1.83, -0.95] },
    bone: 'handR', bot: { p: [0, -0.2, 1.2], r: [0, 0, 0] }, delay: 0.18 },
  { name: 'wreath', shape: WREATH, car: { p: [0, 1.84, -1.15], r: [-UP, 0, 0] },
    bone: 'pelvis', bot: { p: [0, -0.1, -0.46], r: [0.2, Math.PI, 0] }, delay: 0.14 },
  { name: 'latePlate', shape: LATE_PLATE, car: { p: [0, 0.52, -2.84], r: [0, Math.PI, 0] },
    bone: 'pelvis', bot: { p: [0, -0.1, -0.56], r: [0.2, Math.PI, 0] }, delay: 0.16 },
  { name: 'candles', mirror: true, shape: CANDLES, car: { p: [0.26, 1.78, -0.32] },
    bone: 'chest', bot: { p: [0.62, 0.86, -0.08], r: [-0.3, 0, 0] }, delay: 0.1 },
];
