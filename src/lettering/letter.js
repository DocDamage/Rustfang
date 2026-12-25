// Letters words the way a comic does: every letter cut by hand a little differently, with a heavy ink edge, a block
// shadow, and a highlight along the top.
import { createRng } from '../core/rng.js';
import { ALPHABET } from './alphabet.js';
import { slab } from './slab.js';

const INK = '#17131c';

const wideOf = (ch) => (ALPHABET[ch] ?? ALPHABET['?'])[0];

/** How wide a word comes out, for letters one unit tall. */
export const lengthOf = (text, gap = 0.12) => (
  [...text.toUpperCase()].reduce((sum, ch) => sum + wideOf(ch) + gap, -gap));

/** One letter as an outline, with its strokes swelling and thinning. */
function cut(letter, size, weight, rng) {
  const path = new Path2D();
  const [, ...strokes] = ALPHABET[letter] ?? ALPHABET['?'];
  const shake = () => rng.range(-0.025, 0.025) * size;
  for (const stroke of strokes) {
    let x0 = stroke[0] * size + shake();
    let y0 = stroke[1] * size + shake();
    let w0 = weight * size * rng.range(0.92, 1.18);
    for (let i = 2; i < stroke.length; i += 2) {
      const x1 = stroke[i] * size + shake();
      const y1 = stroke[i + 1] * size + shake();
      const w1 = weight * size * rng.range(0.84, 1.14);
      slab(x0, y0, x1, y1, w0, w1).forEach(([x, y], k) => (k ? path.lineTo(x, y) : path.moveTo(x, y)));
      path.closePath();
      [x0, y0, w0] = [x1, y1, w1];
    }
  }
  return path;
}

/**
 * Draws a word centred on where the canvas stands. `arc` bends its line, `swell` makes the letters grow toward the
 * end, `fill` and `light` are its colours, and `depth` is how far its shadow falls.
 */
export function letter(c, text, { size, fill, light = '#fff8e6', weight = 0.27, edge = 0.075, depth = 0.1, arc = 0,
  swell = 0, gap = 0.12, seed = 1, ink = INK }) {
  const rng = createRng(seed * 131 + text.length * 7);
  const letters = [...text.toUpperCase()].map((ch, i, all) => {
    const u = all.length > 1 ? i / (all.length - 1) : 0.5;
    const s = size * (1 + swell * (u - 0.5) * 2) * rng.range(0.94, 1.07);
    return { ch, u, s, wide: wideOf(ch) * s + gap * size };
  });
  const total = letters.reduce((sum, l) => sum + l.wide, 0) - gap * size;
  let x = -total / 2;
  const cuts = letters.map(({ ch, u, s, wide }) => {
    const one = { path: cut(ch, s, weight, rng), x, s, lift: -Math.sin(u * Math.PI) * arc * size - s / 2,
      turn: (u - 0.5) * arc * 0.9 + rng.range(-0.05, 0.05) };
    x += wide;
    return one;
  });
  const each = (draw) => {
    for (const l of cuts) {
      c.save();
      c.translate(l.x, l.lift);
      c.rotate(l.turn);
      draw(l);
      c.restore();
    }
  };
  c.save();
  c.lineJoin = 'miter';
  c.miterLimit = 3;
  c.fillStyle = ink;
  c.strokeStyle = ink;
  c.lineWidth = edge * size * 2;
  for (let i = 4; i >= 0; i--) {
    const off = (depth * size * i) / 4;
    c.save();
    c.translate(off * 0.75, off);
    each((l) => {
      c.stroke(l.path);
      c.fill(l.path);
    });
    c.restore();
  }
  each((l) => {
    c.fillStyle = fill;
    c.fill(l.path);
    c.save();
    c.clip(l.path);
    c.fillStyle = light;
    c.beginPath();
    c.moveTo(-l.s, -l.s);
    c.lineTo(l.s * 2, -l.s);
    c.lineTo(l.s * 2, l.s * 0.24);
    for (let i = 8; i >= 0; i--) c.lineTo(l.s * (i / 4 - 0.4), l.s * (i % 2 ? 0.42 : 0.27));
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = size * 0.017;
    for (let i = 0; i < 9; i++) {
      const y = l.s * (0.76 + i * 0.045);
      c.beginPath();
      c.moveTo(-l.s * 0.2, y + l.s * 0.16);
      c.lineTo(l.s * 1.3, y - l.s * 0.16);
      c.stroke();
    }
    c.restore();
  });
  c.restore();
  return total;
}

/** A spiky burst to stand a word on. `rx` and `ry` are its half sizes. */
export function burst(c, rx, ry, spikes, seed, fill, ink = INK) {
  const rng = createRng(seed * 17 + spikes);
  const points = Array.from({ length: spikes * 2 }, (_, i) => {
    const a = ((i + rng.range(-0.22, 0.22)) / (spikes * 2)) * Math.PI * 2;
    const r = i % 2 ? rng.range(0.6, 0.7) : rng.range(0.84, 1);
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  for (const [size, color] of [[1, ink], [0.94, fill]]) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x * rx * size, y * ry * size);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
}
