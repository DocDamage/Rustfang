import { knuckles, launcher, motor, totem } from '../../vehicles/polar/brackets.js';

export const MOUNTS = {
  front: knuckles(1, 0.51, 2.736, 0.13),
  engine: motor([0, 1.121, -1.15], 1.09),
  wheels: {
    bowPod: { w: 0.37, out: 0.18, bot: [0.13, 0, 0] },
    sternPod: { w: 0.37, out: 0.18, bot: [0.17, 0, 0] },
  },
  lostWheels: { 1: ['sternPodL', 'fanRingL'], '-1': ['sternPodR', 'fanRingR'] },
  elbow: [0.44, 0.51, 0.165],
  guns: launcher([0.736, 1.02, 0.734], 0.86),
  junk: totem([0, 1.34, 0.12], 0.645),
  panels: [
    { on: 'flank', p: [0.115, 0, 0], r: [0, 1.571, 0], w: 0.956, h: 0.4 },
    { on: 'vane', p: [0.115, 0, 0], r: [0, 1.571, 0], w: 0.927, h: 0.4 },
    { on: 'deck', p: [0.025, 0.148, 0.04], r: [-1.571, 0, 0], w: 0.581, h: 0.64 },
  ],
  skins: [
    { on: 'flank', c: [0, 0, 0], s: [0.088, 0.266, 0.569], flat: 0 },
    { on: 'vane', c: [0, 0, 0], s: [0.088, 0.266, 0.569], flat: 0 },
    { on: 'deck', c: [0, 0, 0], s: [0.35, 0.13, 0.46], flat: 1 },
  ],
  decals: [{ on: 'flank', p: [0.11, 0, 0], r: [0, 1.571, 0], w: 0.42, h: 0.417 }],
};
