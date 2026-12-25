// Plain descriptions of the small solids that machines are modelled from. The renderer turns them into geometry.
// Every piece takes a colour name, its size, and where it sits inside its part. `extra` may hold:
//   turn [x, y, z] radians, taper [topX, topZ, slideZ], cut (bevel size), glow (lit, unshaded).
const ORIGIN = [0, 0, 0];
const TURN = Math.PI * 2;

export const box = (color, size, at = ORIGIN, extra = {}) => ({ kind: 'box', color, size, at, ...extra });

/** `size` is [top radius, bottom radius, length, axis, sides]. */
export const rod = (color, size, at = ORIGIN, extra = {}) => ({ kind: 'rod', color, size, at, ...extra });

/** A turned part. `profile` lists [radius, distance along the axis]. */
export const lathe = (color, profile, axis = 'z', at = ORIGIN, extra = {}) => (
  { kind: 'lathe', color, profile, axis, sides: 16, at, ...extra });

/** `size` is [radius, thickness, axis, sides]. */
export const ring = (color, size, at = ORIGIN, extra = {}) => ({ kind: 'ring', color, size, at, ...extra });

export const tube = (color, points, radius, extra = {}) => (
  { kind: 'tube', color, points, radius, sides: 7, at: ORIGIN, ...extra });

/**
 * A flat outline given thickness. With axis 'x' the outline is [z, y], with 'y' it is [x, z], with 'z' it is [x, y].
 * `size` is [thickness, bevel, axis].
 */
export const plate = (color, outline, size, at = ORIGIN, extra = {}) => (
  { kind: 'plate', color, outline, size, at, ...extra });

/** A skin stretched over cross sections. `sections` lists [z, [[x, y], ...]] from back to front. */
export const loft = (color, sections, at = ORIGIN, extra = {}) => ({ kind: 'loft', color, sections, at, ...extra });

/** `count` copies in a line, centred on the piece. */
export function row(count, step, piece) {
  return Array.from({ length: count }, (_, i) => {
    const k = i - (count - 1) / 2;
    return { ...piece, at: piece.at.map((v, axis) => v + step[axis] * k) };
  });
}

/** `count` copies around an axis through the part's origin. */
export const orbit = (count, axis, piece, start = 0) => (
  Array.from({ length: count }, (_, i) => ({ ...piece, spin: [axis, start + (TURN * i) / count] })));

/** Each piece plus its mirror image across the part's middle. */
export const twin = (...pieces) => pieces.flat().flatMap((piece) => [piece, { ...piece, flip: true }]);

/** Points along a circle, in degrees. */
export const arc = (x, y, radius, from, to, steps = 8) => Array.from({ length: steps + 1 }, (_, i) => {
  const angle = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
  return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
});

const times = (list, k) => list.map((v) => (typeof v === 'number' ? v * k : v));
const SHRINK = {
  box: (p, k) => ({ size: times(p.size, k) }),
  rod: ({ size: [a, b, long, ...rest] }, k) => ({ size: [a * k, b * k, long * k, ...rest] }),
  lathe: (p, k) => ({ profile: p.profile.map((point) => times(point, k)) }),
  ring: ({ size: [r, thick, ...rest] }, k) => ({ size: [r * k, thick * k, ...rest] }),
  tube: (p, k) => ({ points: p.points.map((point) => times(point, k)), radius: p.radius * k }),
  plate: ({ outline, size: [thick, cut, ...rest] }, k) => (
    { outline: outline.map((point) => times(point, k)), size: [thick * k, cut * k, ...rest] }),
  loft: (p, k) => ({ sections: p.sections.map(([z, points]) => [z * k, points.map((point) => times(point, k))]) }),
};

/** The same pieces, larger or smaller about the part's origin. */
export const scaled = (k, ...pieces) => pieces.flat(3).map((piece) => ({
  ...piece, ...SHRINK[piece.kind](piece, k), at: times(piece.at, k), ...(piece.cut && { cut: piece.cut * k }),
}));

/** The same pieces moved by `by`. Not for pieces placed with orbit, which turn about the part's own origin. */
export const shifted = (by, ...pieces) => pieces.flat(3).map((piece) => (
  { ...piece, at: piece.at.map((v, i) => v + by[i]) }));
