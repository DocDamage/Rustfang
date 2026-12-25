// Works on one wall of a box. `a` runs to the viewer's right, `y` is height, `o` is how far out from the wall.

export const SIDES = ['x+', 'x-', 'z+', 'z-'];

/** The wall of box `b` on `side`, as { plane, from, to }. */
export function wallOf(b, side) {
  const plane = { 'x+': b.x1, 'x-': b.x0, 'z+': b.z1, 'z-': b.z0 }[side];
  return side[0] === 'x' ? { plane, from: b.z0, to: b.z1 } : { plane, from: b.x0, to: b.x1 };
}

export function createFace(q, side, plane, from, to) {
  const out = side[1] === '+' ? 1 : -1;
  const alongX = side[0] === 'z';
  const right = alongX ? out : -out;
  const start = right > 0 ? from : to;
  const p = (a, y, o) => (alongX ? [start + right * a, y, plane + out * o] : [plane + out * o, y, start + right * a]);

  const face = {
    length: to - from,
    p,
    tag: q.tag,
    panel(a0, y0, a1, y1, o, hex, shade = 1, uv = null) {
      q.quad(p(a0, y0, o), p(a1, y0, o), p(a1, y1, o), p(a0, y1, o), hex, shade, uv);
    },
    /** A block standing proud of the wall. */
    slab(a0, y0, a1, y1, o0, o1, hex, shade = 1, uv = null) {
      face.panel(a0, y0, a1, y1, o1, hex, shade, uv);
      q.quad(p(a0, y1, o1), p(a1, y1, o1), p(a1, y1, o0), p(a0, y1, o0), hex, shade);
      q.quad(p(a0, y0, o0), p(a1, y0, o0), p(a1, y0, o1), p(a0, y0, o1), hex, shade * 0.7);
      q.quad(p(a0, y0, o0), p(a0, y0, o1), p(a0, y1, o1), p(a0, y1, o0), hex, shade * 0.9);
      q.quad(p(a1, y0, o1), p(a1, y0, o0), p(a1, y1, o0), p(a1, y1, o1), hex, shade * 0.9);
    },
    /** The four inner edges of an opening cut `deep` into the wall. */
    reveal(a0, y0, a1, y1, deep, hex, shade = 1) {
      const o = -deep;
      q.quad(p(a0, y0, 0), p(a1, y0, 0), p(a1, y0, o), p(a0, y0, o), hex, shade);
      q.quad(p(a0, y1, o), p(a1, y1, o), p(a1, y1, 0), p(a0, y1, 0), hex, shade * 0.6);
      q.quad(p(a0, y0, 0), p(a0, y0, o), p(a0, y1, o), p(a0, y1, 0), hex, shade * 0.8);
      q.quad(p(a1, y0, o), p(a1, y0, 0), p(a1, y1, 0), p(a1, y1, o), hex, shade * 0.8);
    },
    /** A slanted sheet, such as an awning: high edge at the wall, low edge further out. */
    slope(a0, a1, high, low, o0, o1, hex, shade = 1) {
      q.quad(p(a0, low, o1), p(a1, low, o1), p(a1, high, o0), p(a0, high, o0), hex, shade);
      q.quad(p(a0, high, o0), p(a1, high, o0), p(a1, low, o1), p(a0, low, o1), hex, shade * 0.6);
    },
  };
  return face;
}
