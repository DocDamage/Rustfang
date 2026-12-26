import { knuckles, launcher, motor, totem } from '../../vehicles/polar/brackets.js';

export const MOUNTS = {
  front: knuckles(0.92, 0.58, 1.97, 0.18),
  engine: motor([0, 0.68, -1.96], 0.92),
  wheels: {
    skate: { w: 0.279, out: 0.103, bot: [0.079, 0, 0] },
    idler: { w: 0.279, out: 0.103, bot: [0.113, 0, 0] },
  },
  lostWheels: { 1: ['idlerL', 'skidHeelL'], '-1': ['idlerR', 'skidHeelR'] },
  elbow: [0.425, 1.87, 0.21],
  guns: launcher([0.832, 1.95, 0.03], 0.765),
  junk: totem([0, 3.856, -0.14], 0.634),
  panels: [
    { on: 'cheek', p: [0.108, 0.023, 0], r: [0, 1.571, 0], w: 0.76, h: 0.23 },
    { on: 'skidHeel', p: [0.12, 0, 0.076], r: [0, 1.571, 0], w: 0.624, h: 0.216 },
  ],
  skins: [
    { on: 'cheek', c: [0, 0, 0], s: [0.102, 0.165, 0.495], flat: 0 },
    { on: 'skidHeel', c: [0, 0, 0], s: [0.11, 0.135, 0.432], flat: 0 },
  ],
  decals: [{ on: 'cheek', p: [0.106, 0.006, 0], r: [0, 1.571, 0], w: 0.253, h: 0.235 }],
};
