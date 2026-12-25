// Grease Trap: a food truck with mallets. See garage/fit.js for what the numbers mean.
export const GREASETRAP = {
  front: {
    k: 1.2,
    car: {
      inner: { p: [0.252, 0.55, 3.35], r: [0, 0.06, 0] },
      outer: { p: [0.756, 0.55, 3.266], r: [0, 0.24, 0] },
    },
    hand: {
      inner: { bone: 'hand', bot: { p: [0, -0.98, 0], r: [1.571, 0, 0] } },
      outer: { bone: 'hand', bot: { p: [0.62, -0.5, 0], r: [0, 1.571, 0] } },
    },
  },
  engine: {
    k: 0.85,
    car: { p: [0, 2.86, -0.5] },
    bone: 'chest',
    bot: { p: [0, 0.12, -1.02], r: [-1.571, 0, 0] },
    hides: ['hood', 'fan'],
  },
  wheels: { frontWheel: { w: 0.3, bot: [0, 0, -0.28] }, rearWheel: { w: 0.56 } },
  lostWheels: { 1: ['rearWheelL'], '-1': ['rearWheelR'] },
  elbow: [0.5, 1.05, -0.8],
  guns: { k: 1.2, car: { p: [0.85, 2.86, 2] }, bone: 'chest', bot: { p: [1.1, 1, 0.1], r: [0, 0, 0] } },
  junk: { k: 1.2, car: { p: [-0.55, 2.86, 1.9] }, bone: 'chest', bot: { p: [-0.8, 1.2, 0], r: [0, 0, 0] } },
  panels: [
    { on: 'signWall', p: [0.101, 0, 0], r: [0, 1.571, 0], w: 1.088, h: 0.792 },
    { on: 'cabSide', p: [0.111, 0, 0.04], r: [0, 1.571, 0], w: 0.616, h: 0.6 },
    { on: 'rearArch', p: [0.15, -0.028, 0.03], r: [0, 1.571, 0], w: 1.296, h: 0.526 },
    { on: 'locker', p: [0.132, -0.01, 0], r: [0, 1.571, 0], w: 1.12, h: 0.476 },
    { on: 'roofMiddle', p: [0.614, -0.007, 0], r: [0, 1.571, 0], w: 1.32, h: 0.255 },
  ],
  skins: [
    { on: 'signWall', c: [-0.024, 0, 0], s: [0.106, 0.6, 0.68], flat: 0 },
    { on: 'cabSide', c: [-0.024, 0, 0.04], s: [0.106, 0.6, 0.56], flat: 0 },
    { on: 'door', c: [0.023, 0.023, 0], s: [0.133, 0.953, 0.45], flat: 0 },
    { on: 'rearArch', c: [0.002, -0.028, 0.03], s: [0.117, 0.398, 0.81], flat: 0 },
    { on: 'frontArch', c: [-0.04, -0.029, 0.015], s: [0.16, 0.399, 0.735], flat: 0 },
  ],
  decals: [
    { on: 'cabSide', p: [0.111, -0.24, 0.04], r: [0, 1.571, 0], w: 0.672, h: 0.54 },
    { on: 'roofFront', p: [0.013, 0.305, 0], r: [-1.571, 0, 0], w: 0.588, h: 0.63 },
  ],
};
