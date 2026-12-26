// Guttermaw: a street sweeper with brushes for fists. See garage/fit.js for what the numbers mean.
export const GUTTERMAW = {
  front: {
    k: 1.1,
    car: {
      inner: { p: [0.231, 0.55, 3.05], r: [0, 0.06, 0] },
      outer: { p: [0.693, 0.55, 2.973], r: [0, 0.24, 0] },
    },
    hand: {
      inner: { bone: 'foreArm', bot: { p: [0, -0.66, 0.42], r: [0, 0, 0] } },
      outer: { bone: 'foreArm', bot: { p: [0.5, -0.66, 0], r: [0, 1.571, 0] } },
    },
  },
  engine: {
    k: 0.9,
    car: { p: [0, 1.3, -2.3], r: [-1.571, 0, 0] },
    bone: 'chest',
    bot: { p: [0, -0.42, 0.36], r: [1.571, 0, 0] },
    hides: ['fanHousing', 'fan'],
  },
  wheels: { frontWheel: { w: 0.32, bot: [0.14, 0, 0] }, rearWheel: { w: 0.32, bot: [0.12, 0, 0] } },
  lostWheels: { 1: ['rearWheelL'], '-1': ['rearWheelR'] },
  elbow: [0.5, 0.72, -0.44],
  guns: { car: { p: [0.72, 2, 1.3] }, bone: 'chest', bot: { p: [0.9, 1, 0], r: [0, 0, 0] } },
  junk: { car: { p: [0.45, 2, 1] }, bone: 'head', bot: { p: [0, 0.85, 0.3], r: [0, 0, 0] } },
  panels: [
    { on: 'hopper', p: [0.6, 0.001, 0], r: [0, 1.571, 0], w: 1.029, h: 0.565 },
    { on: 'engineCover', p: [0.584, 0.055, -0.002], r: [0, 1.571, 0], w: 0.884, h: 0.601 },
    { on: 'rearCorner', p: [0.01, -0.101, -0.155], r: [0, 3.142, 0], w: 0.4, h: 0.685 },
    { on: 'lid', p: [0, 0.155, -0.023], r: [-1.571, 0, 0], w: 0.832, h: 0.789, single: true },
  ],
  skins: [
    { on: 'door', c: [0.022, -0.002, 0], s: [0.137, 0.572, 0.4], flat: 0 },
    { on: 'skirt', c: [-0.003, 0, 0], s: [0.215, 0.27, 0.4], flat: 0 },
    { on: 'rearCorner', c: [0.01, -0.101, -0.065], s: [0.25, 0.519, 0.13], flat: 2 },
  ],
  decals: [
    { on: 'engineCover', p: [0.55, 0.055, -0.002], r: [0, 1.571, 0], w: 0.497, h: 0.455 },
    { on: 'door', p: [0.134, -0.117, 0], r: [0, 1.571, 0], w: 0.48, h: 0.401 },
  ],
};
