const panels = ['epaulet', 'flank'].map((on) => ({
  on, p: [0, 0, 0.191], r: [-0.246, 0, 0], w: 0.582, h: 0.433,
}));

export const MOUNTS = {
  front: {
    k: 0.815,
    car: { inner: { p: [0.181, 0.41, 0.981] }, outer: { p: [0.526, 0.41, 0.981] } },
    hand: { inner: { bone: 'hand', bot: { p: [0, -0.51, 0], r: [1.571, 0, 0] } },
      outer: { bone: 'hand', bot: { p: [0.32, -0.211, 0], r: [0, 1.571, 0] } } },
  },
  engine: { k: 0.72, car: { p: [0, 2.58, -0.355] }, bone: 'chest', bot: { p: [0, -0.13, -0.679], r: [-1.571, 0, 0] } },
  wheels: { frontWheel: { w: 0.179 }, rearWheel: { w: 0.179 } },
  lostWheels: { 1: ['rearWheelL'], '-1': ['rearWheelR'] }, elbow: [0.61, 1.18, 0.47],
  guns: { car: { p: [0.94, 1.216, 0.737] }, bone: 'chest', bot: { p: [0.816, 0.715, -0.074] } },
  junk: { car: { p: [0, 2.599, 0.178] }, bone: 'head', bot: { p: [0, 1.027, -0.104] } },
  panels,
  skins: panels.map(({ on }) => ({ on, c: [0, 0, 0.05], s: [0.313, 0.26, 0.126], flat: 2 })),
  decals: panels.map(({ on }) => ({ on, p: [0, 0, 0.093], r: [0, 0, 0], w: 0.451, h: 0.168 })),
};
