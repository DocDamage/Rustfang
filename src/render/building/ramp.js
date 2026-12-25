// Drive-up ramps: planked deck, hazard lip, braced sides.
import { LOOK } from '../../config/look.js';
import { UV } from '../atlas/atlas.js';

/** Adds a quad, turning it over if it would face away from `toward`. */
function facing(q, toward, corners, hex, shade, uv = null) {
  const [a, b, , d] = corners;
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
  const dot = (u[1] * v[2] - u[2] * v[1]) * toward[0] + (u[2] * v[0] - u[0] * v[2]) * toward[1]
    + (u[0] * v[1] - u[1] * v[0]) * toward[2];
  const [p0, p1, p2, p3] = dot < 0 ? [d, corners[2], b, a] : corners;
  q.quad(p0, p1, p2, p3, hex, shade, uv);
}

const SKY = [0, 1, 0];

export function drawRamp(q, r) {
  const { x0, x1, z0, z1, y0, y1, rise } = r;
  const alongX = rise[0] === 'x';
  const way = rise[1] === '+' ? 1 : -1;
  const long = alongX ? x1 - x0 : z1 - z0;
  const wide = alongX ? z1 - z0 : x1 - x0;
  // t runs up the slope from 0 to 1, s runs across it from 0 to 1.
  const at = (t, s, y) => {
    const along = way > 0 ? t : 1 - t;
    return alongX ? [x0 + long * along, y, z0 + wide * s] : [x0 + wide * s, y, z0 + long * along];
  };
  const height = (t) => y0 + (y1 - y0) * t;
  const top = (t, s, lift = 0) => at(t, s, height(t) + lift);
  const deck = (t0, t1, s0, s1, lift, hex, shade, uv) => facing(q, SKY,
    [top(t0, s0, lift), top(t0, s1, lift), top(t1, s1, lift), top(t1, s0, lift)], hex, shade, uv);

  const planks = Math.round(long / 1.1);
  for (let i = 0; i < planks; i++) {
    deck(i / planks, (i + 1) / planks, 0, 1, 0, LOOK.rampFace, i % 2 ? 0.9 : 1.04 - (i % 3) * 0.05);
    deck((i + 0.94) / planks, (i + 1) / planks, 0, 1, 0.012, LOOK.lip, 1);
  }
  // Painted arrows up the middle and a striped lip at the top and bottom.
  for (const from of [0.25, 0.5, 0.75]) {
    const t = (k) => from + k / long;
    for (const side of [-0.2, 0.2]) {
      facing(q, SKY, [top(t(0), 0.5 + side, 0.025), top(t(1), 0.5, 0.025), top(t(1.7), 0.5, 0.025),
        top(t(0.7), 0.5 + side, 0.025)], LOOK.paint, 1);
    }
  }
  const pieces = Math.max(2, Math.round(wide / 1.6));
  const lip = 0.7 / long;
  for (let i = 0; i < pieces; i++) {
    deck(0, lip, i / pieces, (i + 1) / pieces, 0.02, 0xffffff, 0.9, UV.extra('hazard'));
    deck(1 - lip, 1, i / pieces, (i + 1) / pieces, 0.02, 0xffffff, 0.9, UV.extra('hazard'));
  }

  // Sides: a dark sheet behind upright posts, with a rail following the slope.
  const posts = Math.max(3, Math.round(long / 2.2));
  for (const s of [0, 1]) {
    const outward = alongX ? [0, 0, s ? 1 : -1] : [s ? 1 : -1, 0, 0];
    const panel = (t0, t1, low, high, out, shade) => {
      const push = ([x, y, z]) => [x + outward[0] * out, y, z + outward[2] * out];
      const corners = [at(t1, s, low(t1)), at(t0, s, low(t0)), at(t0, s, high(t0)), at(t1, s, high(t1))].map(push);
      facing(q, outward, corners, LOOK.rampFace, shade);
    };
    const ground = () => y0;
    panel(0, 1, ground, height, 0, 0.55);
    panel(0, 1, (t) => Math.max(y0, height(t) - 0.35), height, 0.07, 1.1);
    for (let i = 1; i <= posts; i++) panel(i / posts - 0.26 / long, i / posts, ground, height, 0.05, 0.9);
  }
  // The upright end under the top edge.
  const end = alongX ? [way, 0, 0] : [0, 0, way];
  facing(q, end, [at(1, 0, y0), at(1, 1, y0), at(1, 1, y1), at(1, 0, y1)], LOOK.rampFace, 0.6);
  for (let i = 0; i < pieces; i++) {
    const [s0, s1] = [(i + 0.08) / pieces, (i + 0.92) / pieces];
    const push = ([x, y, z]) => [x + end[0] * 0.04, y, z + end[2] * 0.04];
    facing(q, end, [at(1, s0, y0 + 0.2), at(1, s1, y0 + 0.2), at(1, s1, y1 - 0.2), at(1, s0, y1 - 0.2)].map(push),
      LOOK.rampFace, 0.85);
  }
}
