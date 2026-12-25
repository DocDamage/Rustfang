// Everything that did not hold something else up has been taken off. What is left are the tubes it hung on.
import { box, rod, tube } from '../../parts/pieces.js';

const THIN = 0.024;
const OUT = 0.6; // how near the outside of the panel, so nothing underneath is in the way

/** Tubes the size of the panel they stand in for: `c` its middle, `s` its half sizes, flat along `flat`. */
function cage([cx, cy, cz], s, flat) {
  const [a, b] = [0, 1, 2].filter((axis) => axis !== flat);
  const at = (u, v, d = 0) => {
    const p = [cx, cy, cz];
    p[a] += s[a] * u;
    p[b] += s[b] * v;
    p[flat] += s[flat] * (OUT + d);
    return p;
  };
  const line = (from, to, color = 'body', r = THIN) => {
    const middle = from.map((v, i) => (v + to[i]) / 2);
    return tube(color, [from, middle, to], r);
  };
  const k = 0.86;
  const corners = [[-k, -k], [k, -k], [k, k], [-k, k]];
  const collar = (p) => rod('steel', [THIN * 1.6, THIN * 1.6, 0.05, 'xyz'[flat], 10], p);
  return [
    corners.map(([u, v], i) => line(at(u, v), at(...corners[(i + 1) % 4]))),
    line(at(-k, -k), at(k, k), 'steel', THIN * 0.8), line(at(-k, k), at(k, -k), 'steel', THIN * 0.8),
    corners.map(([u, v]) => collar(at(u, v))),
    box('kHazard', [0.1, 0.1, 0.1].map((v, axis) => (axis === flat ? 0.03 : v)), at(0, 0)),
    tube('cable', [at(-k, -k * 0.4, 0.2), at(0, -k * 0.7, 0.4), at(k, -k * 0.2, 0.2)], 0.011),
  ];
}

export default ({ skins }) => ({
  hides: skins.map(({ on }) => on),
  pieces: skins.map(({ on, c, s, flat, single }, i) => ({ name: `cage-${i}`, mirror: !single, on,
    shape: cage(c, s, flat) })),
});
