// Each six-wheel track comes apart in two three-wheel cassettes.
import { arc, box, orbit, plate, rod, row } from '../../parts/pieces.js';
import { pair, Q } from '../polar/frame.js';

const belt = [...arc(0.49, 0, 0.33, -90, 90), ...arc(-0.49, 0, 0.33, 90, 270)];
const housing = [
  plate('rubber', belt, [0.47, 0.016, 'x']),
  plate('iron', belt.map(([z, y]) => [z * 0.93, y * 0.85]), [0.49, 0.005, 'x']),
  ...[-1, 1].flatMap((side) => [-1, 0, 1].map((k) =>
    box('steel', [0.52, 0.06, 0.136], [0, 0.346 * Math.sin(k * 0.7), side * (0.48 + 0.346 * Math.cos(k * 0.7))],
      { turn: [Q - k * 0.7 * side, 0, 0], cut: 0.01 }))),
  box('shade', [0.48, 0.13, 0.85], [-0.12, 0.13, 0]),
];

const drum = [
  rod('rubber', [0.229, 0.229, 0.075, 'x', 14], [0.25, 0, 0]),
  rod('steel', [0.182, 0.19, 0.05, 'x', 12], [0.28, 0, 0]),
  rod('shade', [0.138, 0.149, 0.05, 'x', 12], [0.295, 0, 0]),
  rod('chrome', [0.052, 0.076, 0.06, 'x', 6], [0.31, 0, 0]),
  orbit(5, 'x', rod('steel', [0.015, 0.016, 0.024, 'x', 6], [0.325, 0.107, 0])),
];

function cassette(name, axle, z, bone, bot) {
  const pads = (up) => ({
    name: name + (up > 0 ? 'Return' : 'Tread'), on: name, at: { p: [0, up * 0.35, -up * 0.081] },
    crawl: [0, 0, up, 0.162],
    shape: [
      row(8, [0, 0, 0.162], box('dark', [0.54, 0.053, 0.143], [0, 0, 0], { cut: 0.009 })),
      row(8, [0, 0, 0.162], box('steel', [0.52, 0.036, 0.052], [0, up * 0.026, 0], { cut: 0.005 })),
    ],
  });
  return [
    pair(name, housing, [0.98, 0.396, z], bone, bot, 0.19, { axle, radius: 0.396, tracked: true }),
    pads(-1), pads(1),
    ...[0, 1, 2].map((i) => ({
      name: name + 'Wheel' + i, on: name, at: { p: [0, -0.025, (i - 1) * 0.48] }, rolls: 0.235, shape: drum,
    })),
  ];
}

export const TRACKS = [
  ...cassette('leadTrack', 'front', 0.837, 'upperArm', [0.39, -0.19, -0.02, 1.33, 0.12, 0.48]),
  ...cassette('heelTrack', 'rear', -0.837, 'calf', [0.43, -0.38, -0.14, 1.28, 0, 0.05]),
];
