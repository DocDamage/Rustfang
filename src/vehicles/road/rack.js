// The host panels are mirror pairs. Their local +X faces out toward the street.
export function rack({ nose, motor, roof, guns, elbow, wheels, panels, scale = 1 }) {
  const armor = panels.map(([on, x, h, w]) => ({
    on, p: [x, 0, 0], r: [0, Math.PI / 2, 0], h, w,
  }));
  return {
    front: {
      k: scale,
      car: {
        inner: { p: [0.22 * scale, nose[0], nose[1]], r: [0, 0.05, 0] },
        outer: { p: [0.68 * scale, nose[0], nose[1] - 0.07], r: [0, 0.21, 0] },
      },
      hand: {
        inner: { bone: 'foreArm', bot: { p: [0.32 * scale, -0.54, 0.22], r: [0, 1.38, 0] } },
        outer: { bone: 'foreArm', bot: { p: [0.32 * scale, -0.54, -0.18], r: [0, 1.68, 0] } },
      },
    },
    engine: { k: scale, car: { p: motor }, bone: 'chest', bot: { p: [0, 0.02, -0.87], r: [-1.57, 0, 0] } },
    wheels, elbow,
    lostWheels: { 1: ['rearWheelL'], '-1': ['rearWheelR'] },
    guns: { k: scale, car: { p: guns }, bone: 'chest', bot: { p: [0.86 * scale, 0.98, -0.17] } },
    junk: { k: scale, car: { p: roof }, bone: 'head', bot: { p: [0, 0.6, -0.18] } },
    panels: armor,
    skins: panels.map(([on, x, h, w]) => ({ on, c: [0, 0, 0], s: [x, h / 2, w / 2], flat: 0 })),
    decals: armor.slice(0, 1).map(({ p, ...a }) => ({ ...a, p: [p[0] + 0.012, 0, 0] })),
  };
}
