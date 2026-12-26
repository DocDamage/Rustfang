// Standard hardware on the back of each hand. Car dimensions follow the width of the bumper.
export function knuckles(k, height, start, sweep) {
  return {
    k,
    car: {
      inner: { p: [0.212 * k, height, start], r: [0, 0.07, 0] },
      outer: { p: [0.632 * k, height, start - sweep], r: [0, 0.27, 0] },
    },
    hand: {
      inner: { bone: 'hand', bot: { p: [0.16, -0.55, 0], r: [1.571, 0, 0] } },
      outer: { bone: 'hand', bot: { p: [0.33, -0.19, -0.06], r: [0, 1.571, 0] } },
    },
  };
}

export const motor = (p, depth) => ({
  k: 0.89, car: { p }, bone: 'chest', bot: { p: [0, 0.03, -depth], r: [-1.571, 0, 0] },
});

export const launcher = (p, height) => ({
  car: { p }, bone: 'chest', bot: { p: [0.78, height, 0.33], r: [0, 0, 0] },
});

export const totem = (p, height) => ({
  car: { p }, bone: 'head', bot: { p: [0, height, -0.21], r: [0, 0, 0] },
});
