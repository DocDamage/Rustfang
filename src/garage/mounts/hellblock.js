// Hellblock: a muscle car with its fists out front. See garage/fit.js for what the numbers mean.
export const HELLBLOCK = {
  front: {
    k: 1,
    car: { inner: { p: [0.21, 0.46, 2.78], r: [0, 0.06, 0] }, outer: { p: [0.63, 0.46, 2.71], r: [0, 0.24, 0] } },
    hand: {
      inner: { bone: 'hand', bot: { p: [0, -0.88, 0.1], r: [1.571, 0, 0] } },
      outer: { bone: 'hand', bot: { p: [0.42, -0.2, 0], r: [0, 1.571, 0] } },
    },
  },
  engine: {
    delay: 0.17, k: 1,
    car: { p: [0, 1, 1.3] },
    bone: 'chest',
    bot: { p: [0, -0.12, -0.86], r: [-1.571, 0, 0] },
    hides: ['blower', 'intake', 'cylinders'],
  },
  wheels: { frontWheel: { w: 0.3 }, rearWheel: { w: 0.38 } },
  lostWheels: { 1: ['rearWheelL'], '-1': ['rearWheelR'] },
  elbow: [0.42, 0.52, 0.5],
  guns: { car: { p: [0.74, 1.06, 1.2] }, bone: 'chest', bot: { p: [0.72, 0.95, -0.05], r: [0, 0, 0] } },
  junk: { car: { p: [0, 1.5, -0.4] }, bone: 'head', bot: { p: [0, 0.62, 0], r: [0, 0, 0] } },
  panels: [
    { on: 'door', p: [0.125, 0.007, 0.012], r: [0, 1.571, 0], w: 0.98, h: 0.366 },
    { on: 'fenderFront', p: [0.227, -0.017, 0.015], r: [0, 1.571, 0], w: 0.728, h: 0.392 },
    { on: 'quarter', p: [0.012, 0.33, -0.118], r: [-1.571, 0, 0], w: 0.316, h: 0.952 },
    { on: 'fenderRear', p: [0.207, -0.036, 0.01], r: [0, 1.571, 0], w: 0.451, h: 0.298 },
    { on: 'spoiler', p: [0, 0.105, -0.02], r: [-1.571, 0, 0], w: 1.305, h: 0.29, single: true },
  ],
  skins: [
    { on: 'door', c: [-0.01, 0.007, 0.012], s: [0.105, 0.278, 0.613], flat: 0 },
    { on: 'fenderFront', c: [0.013, -0.017, 0.015], s: [0.183, 0.297, 0.455], flat: 0 },
    { on: 'fenderRear', c: [0.003, -0.036, 0.01], s: [0.174, 0.298, 0.41], flat: 0 },
    { on: 'quarter', c: [0.012, -0.018, -0.118], s: [0.197, 0.318, 0.722], flat: 0 },
    { on: 'hood', c: [-0.019, 0.013, 0.01], s: [0.399, 0.118, 0.76], flat: 1 },
    { on: 'trunk', c: [0.04, -0.114, -0.032], s: [0.345, 0.226, 0.512], flat: 1 },
  ],
  decals: [
    { on: 'trunk', p: [0.04, 0.125, -0.032], r: [-1.571, 0, 0], w: 0.414, h: 0.512 },
    { on: 'sidePanel', p: [0.127, 0.007, 0], r: [0, 1.571, 0], w: 0.306, h: 0.333 },
  ],
};
