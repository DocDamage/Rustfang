// The body all sculpted pedestrians share. Must match TUBES and HANDS in tools/sculpted/people.py, and HAND in
// anatomy.py.
import { BufferAttribute, BufferGeometry } from 'three';

export const SIZE = 512;
/** Rings, columns, the box in the picture (left, top, width, height), and which part of the ordinary body it is. */
const TUBES = [
  [60, 48, 0, 0, 248, 284, 0], [56, 60, 248, 0, 264, 128, 1], // trunk, hair or hat
  [30, 16, 0, 284, 124, 164, 2], [30, 16, 124, 284, 124, 164, 3], // arms
  [48, 24, 248, 276, 132, 236, 4], [48, 24, 380, 276, 132, 236, 5], // legs
  [72, 60, 248, 128, 200, 148, 1], [9, 12, 448, 128, 64, 64, 1], [9, 12, 448, 128, 64, 64, 1], // face, ears
];
const HAND = [[9, 14], [9, 8], [9, 8], [9, 8], [9, 8], [9, 8]]; // palm, fingers, thumb
const HANDS = [[0, 448, 124, 64, 2], [124, 448, 124, 64, 3]];
const PARTS = [...TUBES, ...HANDS.flatMap((box) => HAND.map((size) => [...size, ...box]))];
export const POINTS = PARTS.reduce((n, [rings, cols]) => n + rings * (cols + 1), 0);

/** Most columns of the hair are over the face, where its edge shows. The face is already painted that way. */
const round = (t, rings) => (rings === 56 ? t - 0.5 * Math.sin(2 * Math.PI * t) / (2 * Math.PI) : t);
const thin = (count, skip) => [...Array.from({ length: count - 1 }, (_, i) => i).filter((i) => i % skip === 0),
  count - 1];

function triangles(skip) {
  const index = [];
  let from = 0;
  for (const [rings, cols] of PARTS) {
    const [down, across] = [thin(rings, skip), thin(cols + 1, skip)];
    for (let j = 1; j < down.length; j++) {
      for (let i = 1; i < across.length; i++) {
        const [a, b] = [from + down[j - 1] * (cols + 1), from + down[j] * (cols + 1)];
        const [p, q] = [across[i - 1], across[i]];
        index.push(a + p, b + q, a + q, a + p, b + p, b + q);
      }
    }
    from += rings * (cols + 1);
  }
  return new BufferAttribute(new Uint16Array(index), 1);
}

/** `position` is which point it is, where round its strip it is painted, and its part; `strip` is that strip. */
export function sharedBody() {
  const position = new Float32Array(POINTS * 3);
  const strip = new Float32Array(POINTS * 2);
  let n = 0;
  for (const [rings, cols, left, top, wide, high, tube] of PARTS) {
    for (let j = 0; j < rings; j++) {
      for (let i = 0; i <= cols; i++, n++) {
        position.set([n, (left + 0.5 + round(i / cols, rings) * (wide - 1)) / SIZE, tube], n * 3);
        strip.set([(top + 0.5) / SIZE, (high - 1) / SIZE], n * 2);
      }
    }
  }
  const body = new BufferGeometry();
  body.setAttribute('position', new BufferAttribute(position, 3));
  body.setAttribute('strip', new BufferAttribute(strip, 2));
  body.userData.triangles = [triangles(1), triangles(2)];
  return body;
}

/** Which way every point faces, smooth across the seam where a strip meets itself and over its closed ends. */
export function facings(places) {
  const out = new Float32Array(places.length);
  let from = 0;
  for (const [rings, cols] of PARTS) {
    const wide = cols + 1;
    const at = (j, i) => (from + j * wide + ((i + cols) % cols)) * 3;
    let turn = 0;
    for (let j = 0; j < rings; j++) {
      const [up, down] = [Math.max(j - 1, 0), Math.min(j + 1, rings - 1)];
      for (let i = 0; i < cols; i++) {
        const [l, r, u, d, o] = [at(j, i - 1), at(j, i + 1), at(up, i), at(down, i), at(j, i)];
        const [ax, ay, az] = [places[r] - places[l], places[r + 1] - places[l + 1], places[r + 2] - places[l + 2]];
        const [bx, by, bz] = [places[d] - places[u], places[d + 1] - places[u + 1], places[d + 2] - places[u + 2]];
        const n = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
        const long = Math.hypot(...n) || 1;
        const across = at(j, i + cols / 2);
        for (let k = 0; k < 3; k++) {
          out[o + k] = n[k] / long;
          turn += out[o + k] * (places[o + k] - places[across + k]);
        }
      }
    }
    const way = turn < 0 ? -1 : 1;
    for (let j = 0; j < rings; j++) {
      const end = j === 0 || j === rings - 1;
      for (let i = 0; i <= cols; i++) {
        const o = (from + j * wide + i) * 3;
        const same = at(j, i);
        if (end) {
          // A closed end is one point: it faces along the strip.
          const next = at(j ? j - 1 : 1, 0);
          const over = at(j ? j - 1 : 1, cols / 2);
          const n = [0, 1, 2].map((k) => places[o + k] - (places[next + k] + places[over + k]) / 2);
          const long = Math.hypot(...n) || 1;
          for (let k = 0; k < 3; k++) out[o + k] = n[k] / long;
        } else for (let k = 0; k < 3; k++) out[o + k] = i === cols ? out[same + k] : out[o + k] * way;
      }
    }
    from += rings * wide;
  }
  return out;
}
