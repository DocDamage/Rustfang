// Pallbearer: a hearse with long bony hands. See garage/fit.js for what the numbers mean.
export const PALLBEARER = {
  front: {
    k: 0.95,
    car: { inner: { p: [0.199, 0.5, 3], r: [0, 0.06, 0] }, outer: { p: [0.598, 0.5, 2.933], r: [0, 0.24, 0] } },
    hand: {
      inner: { bone: 'hand', bot: { p: [0.24, -0.3, 0], r: [0, 1.571, 0] } },
      outer: { bone: 'foreArm', bot: { p: [0.32, -0.2, 0], r: [0, 1.571, 0] } },
    },
  },
  engine: {
    k: 0.8,
    car: { p: [0, 1.34, 1.5] },
    bone: 'chest',
    bot: { p: [0, 0.55, -0.62], r: [-1.571, 0, 0] },
    delay: 0.3,
  },
  wheels: { frontWheel: { w: 0.22 }, rearWheel: { w: 0.22 } },
  lostWheels: { 1: ['rearWheelL'], '-1': ['rearWheelR'] },
  elbow: [0.46, 0.46, 0.4],
  guns: { k: 0.9, car: { p: [0.76, 1.16, 1.5] }, bone: 'chest', bot: { p: [0.62, 0.66, 0.1], r: [0, 0, 0] } },
  junk: { car: { p: [0, 1.82, 0.3] }, bone: 'head', bot: { p: [0, 0.7, 0], r: [0, 0, 0] } },
  panels: [
    { on: 'rearTail', p: [0.205, -0.061, -0.02], r: [0, 1.571, 0], w: 0.865, h: 0.487 },
    { on: 'frontTail', p: [0.248, -0.029, -0.014], r: [0, 1.571, 0], w: 0.729, h: 0.451 },
    { on: 'tailDoor', p: [0.362, -0.055, -0.077], r: [0, 3.142, 0], w: 0.393, h: 0.705 },
    { on: 'landau', p: [0.12, -0.16, -0.002], r: [0, 1.571, 0], w: 0.338, h: 0.41 },
  ],
  skins: [
    { on: 'door', c: [-0.01, 0.222, 0.009], s: [0.091, 0.523, 0.431], flat: 0 },
    { on: 'frontNose', c: [0, -0.056, 0.01], s: [0.28, 0.329, 0.461], flat: 0 },
    { on: 'frontTail', c: [-0.021, -0.029, -0.014], s: [0.239, 0.341, 0.456], flat: 0 },
    { on: 'rearFront', c: [0.013, -0.061, 0.019], s: [0.163, 0.349, 0.333], flat: 0 },
    { on: 'rearTail', c: [0.013, -0.061, -0.02], s: [0.163, 0.369, 0.541], flat: 0 },
    { on: 'bonnetSide', c: [0.049, 0.01, -0.1], s: [0.121, 0.25, 0.68], flat: 0 },
  ],
  decals: [
    { on: 'rearTail', p: [0.203, -0.061, -0.02], r: [0, 1.571, 0], w: 0.487, h: 0.332 },
    { on: 'tailDoor', p: [0.362, -0.337, -0.077], r: [0, 3.142, 0], w: 0.357, h: 0.423 },
  ],
};
