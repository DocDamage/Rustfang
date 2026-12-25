// Skidrift: a trike the wrong way round, with a blade along each arm. See garage/fit.js for what the numbers mean.
export const SKIDRIFT = {
  front: {
    k: 0.76,
    car: { inner: { p: [0.2, 0.5, 1.96], r: [0, 0.05, 0] }, outer: { p: [0.52, 0.46, 1.66], r: [0, 0.3, 0] } },
    hand: {
      inner: { bone: 'hand', bot: { p: [0, -0.42, 0.05], r: [1.571, 0, 0] } },
      outer: { bone: 'foreArm', bot: { p: [0.3, -0.3, 0], r: [0, 1.571, 0] } },
    },
  },
  engine: { k: 0.66, car: { p: [0, 1.22, 0.46] }, bone: 'chest', bot: { p: [0, 0.2, 0.44], r: [1.3, 0, 0] } },
  wheels: { frontWheel: { w: 0.26 }, rearWheel: { w: 0.52 } },
  lostWheels: { 1: ['frontWheelL'], '-1': ['frontWheelR'] },
  elbow: [0.36, 0.5, 0.36],
  guns: { k: 0.74, car: { p: [0.5, 1.0, -0.36] }, bone: 'chest', bot: { p: [0.4, 0.8, -0.3], r: [0, 0, 0] } },
  junk: { k: 0.74, car: { p: [0, 1.04, 1.3] }, bone: 'chest', bot: { p: [0, 0.6, -0.4], r: [0, 0, 0] } },
  panels: [
    { on: 'fin', p: [0.059, 0.06, -0.06], r: [0, 1.571, 0], w: 0.562, h: 0.216 },
    { on: 'guard', p: [0.013, 0.19, 0.04], r: [-1.571, 0, 0], w: 0.235, h: 0.576 },
    { on: 'pod', p: [0.245, -0.005, -0.011], r: [0, 1.571, 0], w: 0.595, h: 0.238 },
    { on: 'beak', p: [0, 0.3, 0.06], r: [-1.571, 0, 0], w: 0.581, h: 0.792, single: true },
  ],
  skins: [
    { on: 'fin', c: [0, 0.06, -0.06], s: [0.035, 0.18, 0.36], flat: 0 },
    { on: 'guard', c: [0.013, 0.01, 0.04], s: [0.163, 0.15, 0.4], flat: 1 },
    { on: 'beak', c: [0, 0.059, 0.06], s: [0.44, 0.212, 0.66], flat: 1, single: true },
    { on: 'pod', c: [0.09, -0.005, -0.011], s: [0.125, 0.175, 0.413], flat: 0 },
    { on: 'tank', c: [0, 0.025, 0.01], s: [0.253, 0.175, 0.31], flat: 1, single: true },
  ],
  decals: [
    { on: 'fin', p: [0.059, 0.06, -0.06], r: [0, 1.571, 0], w: 0.396, h: 0.162 },
    { on: 'guard', p: [0.013, 0.19, 0.04], r: [-1.571, 0, 0], w: 0.196, h: 0.336 },
  ],
};
