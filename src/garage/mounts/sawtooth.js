// Sawtooth: a motorbike and its sidecar, with a saw for a right hand. See garage/fit.js for what the numbers mean.
export const SAWTOOTH = {
  front: {
    k: 0.8,
    car: { inner: { p: [-0.3, 0.5, 1.4], r: [0, 0, 0] }, outer: { p: [0.84, 0.5, 1.3], r: [0, 0.2, 0] } },
    hand: {
      inner: { bone: 'hand', bot: { p: [0, -0.46, 0], r: [1.571, 0, 0] } },
      outer: { bone: 'hand', bot: { p: [0.3, -0.1, 0], r: [0, 1.571, 0] } },
    },
    hides: ['daggers'],
    right: {
      inner: {
        car: { p: [-0.64, 0.5, 1.4], r: [0, 0, 0] },
        bone: 'foreArm',
        bot: { p: [0, -0.3, 0.34], r: [0, 0, 0] },
      },
      outer: {
        car: { p: [0.08, 0.5, 1.3], r: [0, 0, 0] },
        bone: 'foreArm',
        bot: { p: [0.36, -0.36, 0], r: [0, 1.571, 0] },
      },
    },
  },
  engine: {
    k: 0.72,
    car: { p: [-0.47, 0.84, -0.72] },
    bone: 'chest',
    bot: { p: [0, 0.38, -0.46], r: [-1.571, 0, 0] },
    hides: ['dorsalFin'],
  },
  wheels: { frontWheel: { w: 0.22 }, rearWheel: { w: 0.3, bot: [0, 0, -0.16] }, sideWheel: { w: 0.15 } },
  lostWheels: { 1: ['rearWheel'], '-1': ['sideWheel'] },
  elbow: [-0.38, 0.53, 0.36],
  guns: {
    k: 0.8,
    car: { p: [-0.72, 0.84, 0.5] },
    right: { car: { p: [-0.24, 0.84, 0.5], r: [0, 0, 0] } },
    bone: 'chest',
    bot: { p: [0.44, 0.72, 0], r: [0, 0, 0] },
  },
  junk: { k: 0.8, car: { p: [-0.47, 0.62, -0.1] }, bone: 'head', bot: { p: [0, 0.55, 0], r: [0, 0, 0] } },
  panels: [
    { on: 'noseR', p: [-0.337, -0.014, -0.013], r: [0, -1.571, 0], w: 0.66, h: 0.368, single: true },
    { on: 'flank', p: [0.169, 0.329, 0], r: [-1.571, 0, 0], w: 0.27, h: 0.554 },
    { on: 'tank', p: [0.318, -0.069, -0.005], r: [0, 1.571, 0], w: 0.68, h: 0.303 },
    { on: 'fork', p: [0.285, -0.33, 0.004], r: [0, 1.571, 0], w: 0.229, h: 0.812 },
    { on: 'rearFender', p: [0, 0.584, -0.004], r: [-1.571, 0, 0], w: 0.235, h: 0.499, single: true },
    { on: 'powerhead', p: [-0.226, 0.037, 0.01], r: [0, -1.571, 0], w: 0.496, h: 0.255, single: true },
    { on: 'saddle', p: [0, 0.12, 0.002], r: [-1.571, 0, 0], w: 0.305, h: 0.361, single: true },
  ],
  skins: [
    { on: 'tank', c: [0.144, -0.069, -0.005], s: [0.144, 0.229, 0.425], flat: 0 },
    { on: 'flank', c: [0.169, 0.011, 0], s: [0.169, 0.291, 0.42], flat: 0 },
    { on: 'tail', c: [0.154, -0.006, 0.008], s: [0.181, 0.286, 0.388], flat: 0 },
    { on: 'saddle', c: [0, 0, 0.002], s: [0.191, 0.17, 0.274], flat: 1, single: true },
  ],
  decals: [
    { on: 'noseR', p: [-0.314, -0.014, -0.013], r: [0, -1.571, 0], w: 0.413, h: 0.334, single: true },
    { on: 'tank', p: [0.318, -0.069, -0.005], r: [0, 1.571, 0], w: 0.382, h: 0.275 },
  ],
};
