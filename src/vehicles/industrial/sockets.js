// Local +Z points out of each row of lames, even after they swing into place on the shoulders.
export function sockets({ front, engine, wheels, lost = 'rearWheel', elbow, guns, junk, back, plates }) {
  const panels = plates.map(([w, h], i) => ({
    on: i ? 'skirt' : 'sode', p: [0, -0.02, 0.181], r: [-0.16, 0, 0], w: w * 0.91, h: h * 0.87,
  }));
  return {
    front: {
      k: 1,
      car: { inner: { p: [0.235, 0.46, front], r: [0, 0.06, 0] },
        outer: { p: [0.68, 0.46, front - 0.04], r: [0, 0.24, 0] } },
      hand: { inner: { bone: 'hand', bot: { p: [0, -0.76, 0], r: [1.571, 0, 0] } },
        outer: { bone: 'hand', bot: { p: [0.48, -0.21, 0], r: [0, 1.571, 0] } } },
    },
    engine: { k: 0.87, car: { p: engine }, bone: 'chest', bot: { p: [0, -0.05, back], r: [-1.571, 0, 0] } },
    wheels, elbow, lostWheels: { 1: [lost + 'L'], '-1': [lost + 'R'] },
    guns: { car: { p: guns }, bone: 'chest', bot: { p: [0.905, 1.14, 0.14] } },
    junk: { car: { p: junk }, bone: 'head', bot: { p: [0, 0.692, -0.161] } },
    panels,
    skins: panels.map(({ on, w, h }) => ({ on, c: [0, 0, 0.04], s: [w * 0.55, h * 0.57, 0.131], flat: 2 })),
    decals: panels.map(({ on, w, h }) => ({ on, w, h: h / 3.5, p: [0, 0, 0.112], r: [-0.16, 0, 0] })),
  };
}
