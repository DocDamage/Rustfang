// Skyreaver: a strike craft on four lift fans. See garage/fit.js for what the numbers mean.
export const SKYREAVER = {
  front: {
    k: 0.85,
    car: { inner: { p: [0.18, 0.62, 2.5], r: [0, 0.1, 0] }, outer: { p: [0.5, 0.62, 2.2], r: [0, 0.5, 0] } },
    hand: {
      inner: { bone: 'hand', bot: { p: [0, -0.5, 0], r: [1.571, 0, 0] } },
      outer: { bone: 'hand', bot: { p: [0.3, -0.2, 0], r: [0, 1.571, 0] } },
    },
  },
  engine: { k: 0.8, car: { p: [0, 1.3, -1.0] }, bone: 'chest', bot: { p: [0, 0.1, -0.7], r: [-1.571, 0, 0] } },
  wheels: { podFront: { w: 0.3 }, podRear: { w: 0.3 } },
  lostWheels: { 1: ['podRearL'], '-1': ['podRearR'] },
  elbow: [0, 0.4, -0.5],
  guns: { car: { p: [0.4, 1.1, 0] }, bone: 'chest', bot: { p: [0.5, 0.9, -0.1], r: [0, 0, 0] } },
  junk: { car: { p: [-0.4, 1.2, -0.4] }, bone: 'chest', bot: { p: [-0.5, 0.9, -0.2], r: [0, 0, 0] } },
  panels: [
    { on: 'nacelle', p: [0.331, 0.036, 0.01], r: [0, 1.571, 0], w: 0.819, h: 0.389 },
    { on: 'blade', p: [0.212, 0.105, -0.24], r: [-1.571, 0, 0], w: 0.31, h: 0.722 },
  ],
  skins: [
    { on: 'wing', c: [0.334, 0.005, -0.075], s: [0.391, 0.065, 0.725], flat: 1 },
    { on: 'nacelle', c: [0, 0.036, 0.01], s: [0.301, 0.353, 0.63], flat: 0 },
    { on: 'tasset', c: [0, -0.048, 0.006], s: [0.254, 0.077, 0.394], flat: 1 },
    { on: 'blade', c: [0.212, 0.019, -0.24], s: [0.238, 0.061, 0.84], flat: 1 },
  ],
  decals: [
    { on: 'nacelle', p: [0.331, 0.036, 0.01], r: [0, 1.571, 0], w: 0.58, h: 0.247 },
  ],
};
