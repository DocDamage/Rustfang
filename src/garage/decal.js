// The sticker from the paint shop, on both sides of a machine. A square one, as big as the panel allows.
import { box } from '../parts/pieces.js';

export const decal = ({ decals }, name) => ({ pieces: decals.map(({ on, p, r, w, h, single }, i) => {
  const size = Math.min(w, h, 0.62);
  return { name: `decal-${i}`, mirror: !single, on, at: { p, r },
    shape: [box('body', [size, size, 0.008], [0, 0, 0.004], { cut: 0, decal: `stuck-${name}` })] };
}) });
