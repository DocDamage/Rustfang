// Four short track units, two a side. The belts are made of runs of pads that slide by their own spacing, the drums
// turn, and the road wheels turn faster, being smaller. Two of the units become his feet and the other two his shins.
// Same format as hull.js.
import { band } from '../../parts/fittings.js';
import { box, lathe, orbit, plate, rod, row } from '../../parts/pieces.js';

const UP = Math.PI / 2;
const W = 0.46; // how wide a unit is
const HIGH = 0.38; // from its middle to the road
const LONG = 0.6; // from its middle to the middle of a drum
const DRUM = { r: 0.24, y: 0.12 };
const ROAD = { r: 0.15, y: -0.18, at: [-0.31, 0, 0.31] };
const FOOT = 0.42; // half of the stretch that lies on the road

/** The solid inside of the belt, seen from the side, as [z, y]. */
const CORE = (() => {
  const bow = Array.from({ length: 6 }, (_, i) => {
    const a = ((-47 + (137 * i) / 5) * Math.PI) / 180;
    return [LONG + Math.cos(a) * (DRUM.r - 0.02), DRUM.y + Math.sin(a) * (DRUM.r - 0.02)];
  });
  return [[-FOOT, 0.03 - HIGH], [FOOT, 0.03 - HIGH], ...bow, ...[...bow].reverse().map(([z, y]) => [-z, y])];
})();

const PAD = [box('black', [W, 0.036, 0.086], [0, 0, 0], { cut: 0 }),
  box('steel', [W * 0.96, 0.03, 0.024], [0, -0.026, 0], { cut: 0 })];

/** `n` pads going round from `a` to `b`, both [z, y], with the grousers outward. */
function run(a, b, n) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [dz, dy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  const step = long / n;
  const tilt = Math.atan2(dy, -dz); // lying on the road it runs backward
  return { crawl: [0, dy, dz, step], shape: Array.from({ length: n - 1 }, (_, i) => PAD.map((piece) => ({
    ...piece, turn: [tilt, 0, 0],
    at: [0, a[1] + dy * step * (i + 0.5) + piece.at[1] * Math.cos(tilt),
      a[0] + dz * step * (i + 0.5) + piece.at[1] * Math.sin(tilt)],
  }))) };
}

const [TIP, HEEL] = [[0.765, -0.055], [FOOT, 0.02 - HIGH]];
const back = ([z, y]) => [-z, y];

const FRAME = [
  plate('rubber', CORE, [W * 0.93, 0.01, 'x']),
  plate('dark', CORE.map(([z, y]) => [z * 0.86, y * 0.8]), [W * 0.97, 0.004, 'x']),
  // The beam everything hangs from, bolted on by somebody with a torque wrench and a list.
  plate('body', [[-0.4, -0.06], [0.4, -0.06], [0.52, 0.06], [0.4, 0.14], [-0.4, 0.14], [-0.52, 0.06]], [0.05, 0.012,
    'x'],
    [W * 0.49, 0, 0]),
  row(5, [0, 0, 0.17], rod('chrome', [0.018, 0.018, 0.03, 'x', 6], [W * 0.49 + 0.03, 0.09, 0])),
  row(2, [0, 0, 0.44], rod('iron', [0.05, 0.05, 0.06, 'x', 10], [W * 0.49, 0.25, 0])),
  box('hazard', [0.02, 0.05, 0.42], [W * 0.49 + 0.03, 0.005, 0], { cut: 0 }),
  row(3, [0, 0, 0.31], box('steel', [0.03, 0.2, 0.05], [W * 0.47, -0.1, 0.06], { turn: [0.5, 0, 0] })),
  // Inside: the axle stub, and a grease nipple that has never been missed.
  rod('iron', [0.12, 0.14, 0.1, 'x', 14], [-W * 0.5, 0, 0]), rod('gold', [0.03, 0.03, 0.14, 'x', 6], [-W * 0.5, 0, 0]),
];

const drum = (teeth) => [
  orbit(13, 'x', box('black', [W, 0.036, 0.086], [0, DRUM.r, 0], { cut: 0 })),
  orbit(13, 'x', box('steel', [W * 0.96, 0.03, 0.024], [0, DRUM.r + 0.026, 0], { cut: 0 })),
  lathe('iron', [[0, 0.03], [0.07, 0.03], [0.1, 0], [0.17, 0], [0.19, -0.02], [0.19, -0.06], [0, -0.06]], 'x',
    [W * 0.5, 0, 0], { sides: 16 }),
  band(teeth ? 'gold' : 'rusty', 0.13, 0.03, 'x', [W * 0.5 + 0.005, 0, 0], 14),
  teeth ? orbit(teeth, 'x', box('steel', [0.035, 0.06, 0.04], [W * 0.49, 0.2, 0], { cut: 0, taper: [1, 0.5, 0] })) : [],
  orbit(6, 'x', rod('chrome', [0.014, 0.014, 0.03, 'x', 6], [W * 0.5 + 0.01, 0.1, 0])),
];

const ROADWHEEL = [
  rod('rubber', [ROAD.r, ROAD.r, 0.09, 'x', 16], [W * 0.5, 0, 0]),
  lathe('shade', [[0, 0.055], [0.045, 0.055], [0.06, 0.03], [0.1, 0.03], [0.115, 0.05], [0.12, 0], [0, 0]], 'x',
    [W * 0.5 + 0.01, 0, 0], { sides: 14 }),
  orbit(5, 'x', rod('chrome', [0.012, 0.012, 0.03, 'x', 5], [W * 0.5 + 0.045, 0.078, 0])),
];

/** One unit, and everything on it that moves. */
function unit(name, axle, car, bone, bot, delay) {
  const own = (suffix, extra) => ({ name: name + suffix, mirror: true, on: name, at: { p: [0, 0, 0] }, ...extra });
  return [
    { name, mirror: true, axle, tracked: true, radius: HIGH, shape: FRAME, car, bone, bot, delay },
    own('Ground', run(HEEL, back(HEEL), 7)), own('Tail', run(back(HEEL), back(TIP), 4)),
    own('Return', run([-LONG, 0.36], [LONG, 0.36], 10)), own('Nose', run(TIP, HEEL, 4)),
    own('Sprocket', { at: { p: [0, DRUM.y, LONG] }, rolls: DRUM.r, shape: drum(10) }),
    own('Idler', { at: { p: [0, DRUM.y, -LONG] }, rolls: DRUM.r, shape: drum(0) }),
    ...ROAD.at.map((z, i) => own(`Road${i}`, { at: { p: [0, ROAD.y, z] }, rolls: ROAD.r, shape: ROADWHEEL })),
  ];
}

export const TRACK_PARTS = [
  ...unit('trackFront', 'front', { p: [0.95, HIGH, 0.9] }, 'foot', { p: [0.04, -0.24, 0.12] }, 0.2),
  ...unit('trackRear', 'rear', { p: [0.95, HIGH, -0.86] }, 'calf', { p: [0.42, -0.26, -0.06], r: [-UP, 0, 0] }, 0.14),
];
