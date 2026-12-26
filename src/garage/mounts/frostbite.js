import { knuckles, launcher, motor, totem } from '../../vehicles/polar/brackets.js';

export const MOUNTS = {
  front: knuckles(1.14, 0.57, 2.65, -0.025),
  engine: motor([0, 1.83, 0.52], 1.25),
  wheels: {
    leadTrack: { w: 0.51, out: 0.09, bot: [0.12, 0, 0] },
    heelTrack: { w: 0.51, out: 0.09, bot: [0.18, 0, 0] },
  },
  lostWheels: { 1: ['heelTrackL'], '-1': ['heelTrackR'] },
  elbow: [0.32, 0.65, 0.602],
  guns: launcher([0.95, 1.34, 1.01], 0.88),
  junk: totem([0, 1.63, -1.1], 0.65),
  panels: [
    { on: 'radiator', p: [0.401, 0, -0.032], r: [0, 1.571, 0], w: 0.985, h: 0.455 },
    { on: 'sideWindow', p: [0.106, -0.341, 0.041], r: [0, 1.571, 0], w: 0.97, h: 0.215 },
    { on: 'snowWing', p: [0.6, 0, 0.088], r: [0, 0, 0], w: 1.024, h: 0.386 },
  ],
  skins: [
    { on: 'radiator', c: [0, 0, 0], s: [0.366, 0.39, 0.783], flat: 0 },
    { on: 'sideWindow', c: [0, 0, 0.06], s: [0.058, 0.39, 0.52], flat: 0 },
    { on: 'beacon', c: [0, 0, 0], s: [0.407, 0.079, 0.537], flat: 1 },
  ],
  decals: [{ on: 'snowWing', p: [0.501, 0.01, 0.074], r: [0, 0, 0], w: 0.61, h: 0.42 }],
};
