// Gallows: a tow truck whose right arm is the crane. See garage/fit.js for what the numbers mean.
export const GALLOWS = {
  front: {
    k: 1.05,
    car: {
      inner: { p: [0.221, 0.5, 3.12], r: [0, 0.06, 0] },
      outer: { p: [0.662, 0.5, 3.046], r: [0, 0.24, 0] },
    },
    hand: {
      inner: { bone: 'hand', bot: { p: [0, -0.86, 0], r: [1.571, 0, 0] } },
      outer: { bone: 'hand', bot: { p: [0.42, -0.2, 0], r: [0, 1.571, 0] } },
    },
    right: {
      inner: { bone: 'hand', bot: { p: [0, 0, 0.42], r: [0, 0, 0] } },
      outer: { bone: 'hand', bot: { p: [0.42, 0, 0], r: [0, 1.571, 0] } },
    },
  },
  engine: { k: 1, car: { p: [0, 1.52, 1.75] }, bone: 'chest', bot: { p: [0, -0.2, -1.1], r: [-1.571, 0, 0] } },
  wheels: { frontWheel: { w: 0.28 }, frontWheelR: { w: 0.28, bot: [-0.2, -0.12, 0] }, dualOuter: { w: 0.26 } },
  lostWheels: { 1: ['dualOuterL', 'dualInnerL'], '-1': ['dualOuterR', 'dualInnerR'] },
  elbow: [-0.2, 0.62, -0.95],
  guns: { car: { p: [0.78, 1.25, 1.6] }, bone: 'chest', bot: { p: [0.6, 1.04, 0.1], r: [0, 0, 0] } },
  junk: { car: { p: [0, 2.2, 0.2] }, bone: 'head', bot: { p: [0, 0.7, 0], r: [0, 0, 0] } },
  panels: [
    { on: 'wingL', p: [0.339, 0.041, -0.035], r: [0, 1.571, 0], w: 1.256, h: 0.508, single: true },
    { on: 'wingR', p: [-0.339, 0.041, -0.035], r: [0, -1.571, 0], w: 1.256, h: 0.508, single: true },
    { on: 'doorL', p: [0.128, 0, 0.017], r: [0, 1.571, 0], w: 0.78, h: 0.462, single: true },
    { on: 'doorR', p: [-0.128, 0, 0.017], r: [0, -1.571, 0], w: 0.78, h: 0.462, single: true },
    { on: 'roof', p: [0.748, 0.254, -0.064], r: [0, 1.571, 0], w: 0.774, h: 0.409, single: true },
    { on: 'roof', p: [-0.748, 0.254, -0.064], r: [0, -1.571, 0], w: 0.774, h: 0.409, single: true },
    { on: 'tailboard', p: [0, 0.017, -0.07], r: [0, 3.142, 0], w: 1.296, h: 0.247, single: true },
  ],
  skins: [
    { on: 'doorL', c: [-0.026, 0, 0.017], s: [0.124, 0.35, 0.487], flat: 0, single: true },
    { on: 'doorR', c: [0.026, 0, 0.017], s: [0.124, 0.35, 0.487], flat: 0, single: true },
    { on: 'bonnet', c: [0.312, 0.045, -0.017], s: [0.324, 0.28, 0.678], flat: 1 },
    { on: 'bedside', c: [0.022, 0.053, 0], s: [0.097, 0.223, 0.56], flat: 0 },
    { on: 'fender', c: [-0.044, -0.063, -0.02], s: [0.316, 0.323, 0.7], flat: 0 },
    { on: 'wingL', c: [-0.051, 0.041, -0.035], s: [0.359, 0.385, 0.785], flat: 0, single: true },
    { on: 'wingR', c: [0.051, 0.041, -0.035], s: [0.359, 0.385, 0.785], flat: 0, single: true },
    { on: 'locker', c: [0.003, 0, 0], s: [0.223, 0.181, 0.51], flat: 1 },
  ],
  decals: [
    { on: 'bonnet', p: [0.312, 0.325, -0.017], r: [-1.571, 0, 0], w: 0.259, h: 0.474 },
    { on: 'fender', p: [0.288, -0.063, -0.02], r: [0, 1.571, 0], w: 0.56, h: 0.323 },
  ],
};
