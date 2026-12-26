// Tombhaul: a monster truck with a headstone in each hand. See garage/fit.js for what the numbers mean.
export const TOMBHAUL = {
  front: {
    k: 1.35,
    car: {
      inner: { p: [0.3, 1.0, 2.98], r: [0, 0.05, 0] },
      outer: { p: [0.86, 1.0, 2.84], r: [0, 0.24, 0] },
    },
    hand: {
      inner: { bone: 'hand', bot: { p: [0, -0.78, 0.1], r: [1.571, 0, 0] } },
      outer: { bone: 'hand', bot: { p: [0.5, -0.3, 0], r: [0, 1.571, 0] } },
    },
  },
  engine: {
    k: 1.05,
    car: { p: [0, 2.3, 1.42] },
    bone: 'chest',
    bot: { p: [0, -0.62, 0.86], r: [1.3, 0, 0] },
    hides: ['blower'],
  },
  wheels: { frontWheel: { w: 0.7, out: 0.075, bot: [0.18, 0, 0] },
    rearWheel: { w: 0.7, out: 0.075, bot: [0.24, 0, 0] } },
  lostWheels: { 1: ['rearWheelL'], '-1': ['rearWheelR'] },
  elbow: [0.4, 0.7, -0.5],
  guns: { k: 1.2, car: { p: [0.5, 3.02, -0.2] }, bone: 'chest', bot: { p: [0.44, 1.32, -0.42], r: [0, 0, 0] } },
  junk: { k: 1.2, car: { p: [-0.5, 3.04, -0.2] }, bone: 'chest', bot: { p: [-0.44, 1.32, -0.42], r: [0, 0, 0] } },
  panels: [
    { on: 'bedside', p: [0.103, 0.089, -0.03], r: [0, 1.571, 0], w: 1.552, h: 0.513 },
    { on: 'door', p: [0.175, 0.07, 0.01], r: [0, 1.571, 0], w: 0.944, h: 0.647 },
    { on: 'flare', p: [-0.055, 0.30, 0.12], r: [-1.571, 0, 0], w: 0.396, h: 0.97 },
    { on: 'tailgate', p: [0, 0.035, -0.12], r: [0, 3.142, 0], w: 1.237, h: 0.383, single: true },
    { on: 'ribs', p: [0, 0.833, 0], r: [-1.571, 0, 0], w: 1.357, h: 1.036, single: true },
  ],
  skins: [
    { on: 'door', c: [0.017, 0.07, 0.01], s: [0.127, 0.49, 0.59], flat: 0 },
    { on: 'bedside', c: [-0.005, 0.089, -0.03], s: [0.111, 0.389, 0.97], flat: 0 },
    { on: 'bonnet', c: [0.388, -0.046, -0.01], s: [0.387, 0.254, 0.77], flat: 1 },
    { on: 'tailgate', c: [0, 0.01, 0.005], s: [0.773, 0.29, 0.105], flat: 2, single: true },
    { on: 'roof', c: [0, 0.36, -0.26], s: [0.785, 0.53, 0.82], flat: 1, single: true },
  ],
  decals: [
    { on: 'door', p: [0.162, 0.07, 0.01], r: [0, 1.571, 0], w: 0.649, h: 0.441 },
    { on: 'bonnet', p: [0.388, 0.238, -0.01], r: [-1.571, 0, 0], w: 0.349, h: 0.616 },
  ],
};
