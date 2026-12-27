// Where each car keeps the people it has caught, from left, up and forward of its middle, and how they are taking it.
import { nightly } from '../../config/nightmares.js';

const seat = (x, y, z, pitch = 0, yaw = 0, roll = 0, scale = 1) => ({ x, y, z, pitch, yaw, roll, scale });
const DOWN = Math.PI / 2;

export const SEATS = {
  ...nightly((row) => [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, row.seat, j < 2 ? 1 : -1, DOWN, x))),
  'punchline': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 1.9, j < 2 ? 1 : -1, DOWN, x)),
  'highwire': [0.3, -0.3, 0.45, -0.45].map((x, j) => seat(x, 1, j < 2 ? 1 : -1, DOWN, x)),
  'till': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 2, j < 2 ? 1 : -1, DOWN, x)),
  'earthmover': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 2, j < 2 ? 1 : -1, DOWN, x)),
  'railreaper': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 1.8, j < 2 ? 1 : -1, DOWN, x)),
  'frostbite': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 1.6, j < 2 ? 1 : -1, DOWN, x)),
  'backdraft': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 2.3, j < 2 ? 1 : -1, DOWN, x)),
  'skyhook': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 1.6, j < 2 ? 1 : -1, DOWN, x)),
  'undertow': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 1.2, j < 2 ? 1 : -1, DOWN, x)),
  'lowblow': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 1.3, j < 2 ? 1 : -1, DOWN, x)),
  'graveworm': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 1.7, j < 2 ? 1 : -1, DOWN, x)),
  'iron-tithe': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 2, j < 2 ? 1 : -1, DOWN, x)),
  'prismwrit': [0.45, -0.45, 0.7, -0.7].map((x, j) => seat(x, 1.6, j < 2 ? 1 : -1, DOWN, x)),
  // Flat on the hood, holding on to the front of it.
  hellblock: [seat(0.45, 1.36, 1.3, DOWN, 0.2), seat(-0.45, 1.36, 1.3, DOWN, -0.2), seat(0.42, 1.72, 0.9, DOWN, 0.6),
    seat(-0.42, 1.72, 0.9, DOWN, -0.6)],
  // In a pile in the sidecar.
  sawtooth: [seat(-1.05, 1.15, 0.1, -0.3), seat(-1.15, 1.3, -0.35, 0.3, 1.9), seat(-1.0, 1.75, 0, DOWN, 1.2),
    seat(-1.1, 2.05, -0.2, DOWN, -0.7)],
  // In the back, as far as the roof allows.
  pallbearer: [seat(0.4, 1.95, -0.6, DOWN, 0.1), seat(-0.4, 1.95, -0.6, DOWN, -0.1), seat(0.2, 2.3, -1.4, DOWN, 1.4),
    seat(-0.1, 2.3, -0.3, DOWN, -1.5)],
  // Hanging off the boom by the belt.
  gallows: [seat(0, 1.75, -2.7, 0.4), seat(0.65, 1.85, -2.4, 0.5, 1.1), seat(-0.65, 1.85, -2.4, 0.5, -1.1),
    seat(0.4, 2.5, -2.1, 1.2, 2.2), seat(-0.4, 2.5, -2.1, 1.2, -2.2)],
  // Head first into the hopper, with only the legs still out.
  guttermaw: Array.from({ length: 9 }, (_, i) => seat(((i % 3) - 1) * 0.55, 1.95 + Math.floor(i / 3) * 0.2,
    -0.9 - Math.floor(i / 3) * 0.6, Math.PI * 0.9, i * 0.9, ((i % 3) - 1) * 0.25)),
  // In the frying basket on the roof.
  greasetrap: [seat(0.45, 3.0, 0.2, 0.2, 0.5), seat(-0.45, 3.0, 0.2, 0.2, -0.5), seat(0.4, 3.0, -0.8, 0.2, 2.4),
    seat(-0.4, 3.0, -0.8, 0.2, -2.4)],
  // In the bed, round the headstone, reading it.
  machwraith: [seat(0.55, 1.38, -0.94, DOWN), seat(-0.55, 1.38, -0.94, DOWN),
    seat(0.28, 1.67, -0.46, DOWN), seat(-0.28, 1.67, -0.46, DOWN)],
  tombhaul: [seat(0.5, 2.0, -1.2, 0.2, 2.6), seat(-0.5, 2.0, -1.2, 0.2, -2.6), seat(0.45, 2.0, -2.0, -0.2, 0.6),
    seat(-0.45, 2.0, -2.0, -0.2, -0.6)],
  // Stuck to the clips either side by whatever they had in their pockets, and one on the seat, which is worse.
  skidrift: [seat(0.72, 1.15, -0.5, 0.2, 1.4), seat(-0.72, 1.15, -0.5, 0.2, -1.4), seat(0.72, 1.45, 0.1, DOWN, 0.4),
    seat(-0.72, 1.45, 0.1, DOWN, -0.4)],
  // Along the wings, flat, holding on to the front edge. There is no smoking.
  skyreaver: [seat(1.0, 1.35, -0.3, DOWN, 0.1), seat(-1.0, 1.35, -0.3, DOWN, -0.1), seat(1.6, 1.35, -0.5, DOWN, 0.2),
    seat(-1.6, 1.35, -0.5, DOWN, -0.2)],
  blacktop: [seat(0.45, 1.27, -1.3, DOWN, 2.9), seat(-0.45, 1.27, -1.3, DOWN, -2.9),
    seat(0.3, 1.71, -0.45, DOWN), seat(-0.3, 1.71, -0.45, DOWN)],
  warbringer: [seat(1, 1.2, 0.7), seat(-1, 1.2, 0.7), seat(0.9, 1.32, -1.3, 0, 2.8), seat(-0.9, 1.32, -1.3, 0, -2.8)],
};

export const BATTER = 0xe0a048;
