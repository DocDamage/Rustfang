// The parts that stand proud of a wall: ledges, corner stones, roof mouldings, pipes, ladders, shop signs.
import { LOOK } from '../../config/look.js';
import { NEON_SIGNS, SIGNS } from '../atlas/signs.js';
import { UV } from '../atlas/atlas.js';
import { LIP, SHOP } from './styles.js';

export function crown(face, top, look) {
  const { trim, hex } = look;
  const end = face.length;
  face.panel(0, top - LIP, end, top, 0, hex, 1.1);
  face.slab(0, top - 0.3, end, top, 0, trim.crown, hex, 1.25);
  face.slab(0, top - LIP - 0.1, end, top - LIP + 0.08, 0, trim.crown * 0.5, hex, 1.15);
  if (!trim.dentils) return;
  const count = Math.floor(end / trim.dentils);
  const step = end / count;
  for (let i = 0; i < count; i++) {
    const a = (i + 0.5) * step;
    face.slab(a - 0.14, top - LIP + 0.08, a + 0.14, top - 0.3, 0, trim.crown * 0.75, hex, 1.05);
  }
}

export function corners(face, from, top, look) {
  const { trim, hex } = look;
  const end = face.length;
  if (trim.corner === 'pilaster') {
    for (const [l, r] of [[0, 0.42], [end - 0.42, end]]) face.slab(l, from, r, top - LIP - 0.1, 0, 0.1, hex, 1.12);
    return;
  }
  for (let y = from, i = 0; y + 0.6 < top - LIP; y += 0.75, i++) {
    const w = i % 2 ? 0.42 : 0.7;
    face.slab(0, y + 0.05, w, y + 0.7, 0, 0.08, hex, 1.15);
    face.slab(end - w, y + 0.05, end, y + 0.7, 0, 0.08, hex, 1.15);
  }
}

export function ledges(face, from, rowHeight, rows, look) {
  const end = face.length;
  face.slab(0, from - 0.12, end, from + 0.14, 0, 0.16, look.hex, 1.2);
  if (!look.trim.band) return;
  for (let i = 1; i < rows; i++) {
    const y = from + i * rowHeight;
    face.slab(0, y - look.trim.band / 2, end, y + look.trim.band / 2, 0, 0.09, look.hex, 1.14);
  }
}

export function drainpipe(face, a, top) {
  const color = LOOK.metal;
  face.slab(a - 0.09, 0.3, a + 0.09, top - LIP, 0.05, 0.23, color, 0.85);
  face.slab(a - 0.24, top - LIP - 0.1, a + 0.24, top - 0.3, 0, 0.32, color, 1);
  face.slab(a - 0.12, 0.15, a + 0.12, 0.4, 0.05, 0.38, color, 0.8);
  for (let y = 2.4; y < top - 2; y += 3.1) face.slab(a - 0.17, y, a + 0.17, y + 0.14, 0, 0.27, color, 1.1);
}

/** Iron landings with zigzag steps, kept shallow so climbers pass them cleanly. */
export function fireEscape(face, a, from, rowHeight, rows) {
  const color = LOOK.metalDark;
  const half = 1.55;
  for (let i = 0; i < rows; i++) {
    const y = from + i * rowHeight + 0.35;
    face.slab(a - half, y, a + half, y + 0.07, 0, 0.5, color, 1.3);
    for (const rail of [0.5, 0.95]) face.slab(a - half, y + rail, a + half, y + rail + 0.05, 0.46, 0.5, color, 1.4);
    for (let k = 0; k <= 6; k++) {
      const at = a - half + (k / 6) * (half * 2 - 0.05);
      face.slab(at, y, at + 0.05, y + 0.98, 0.46, 0.5, color, 1.2);
    }
    if (i === rows - 1) continue;
    // Steps up to the next landing, swapping direction each floor.
    const lean = i % 2 ? -1 : 1;
    for (let k = 1; k < 9; k++) {
      const at = a + lean * (-1.1 + (k / 9) * 2.2);
      const up = y + (k / 9) * rowHeight;
      face.slab(at - 0.18, up, at + 0.18, up + 0.05, 0.12, 0.42, color, 1.35);
    }
  }
}

export function ladder(face, a, from, top) {
  const color = LOOK.metal;
  for (const side of [-0.28, 0.22]) face.slab(a + side, from, a + side + 0.06, top - 0.3, 0.1, 0.18, color, 0.9);
  for (let y = from + 0.3; y < top - 0.5; y += 0.45) {
    face.slab(a - 0.22, y, a + 0.22, y + 0.05, 0.12, 0.16, color, 1.1);
  }
}

/** A long board over the shops, sometimes with a striped awning under it. */
export function shopSign(face, a0, a1, rng) {
  const middle = (a0 + a1) / 2;
  const half = Math.min(2.2, (a1 - a0) / 2 - 0.2);
  const sign = UV.sign(Math.floor(rng.next() * (SIGNS.length + NEON_SIGNS.length)));
  face.slab(middle - half, SHOP - 0.62, middle + half, SHOP + 0.48, 0, 0.24, 0xffffff, 1, sign);
  for (const side of [-0.7, 0.7]) {
    // Hooded lamps pointing back at the board.
    face.slab(middle + half * side - 0.04, SHOP + 0.48, middle + half * side + 0.04, SHOP + 0.72, 0, 0.42,
      LOOK.metalDark);
    face.slab(middle + half * side - 0.16, SHOP + 0.5, middle + half * side + 0.16, SHOP + 0.64, 0.32, 0.52,
      LOOK.metalDark, 1.3);
  }
  if (rng.next() < 0.5) return;
  const cloth = rng.pick(LOOK.awnings);
  for (let i = 0; i < 8; i++) {
    const l = middle - half + (i / 8) * half * 2;
    const r = l + half / 4;
    face.slope(l, r, SHOP - 0.62, SHOP - 1.05, 0.06, 0.62, i % 2 ? LOOK.awningPale : cloth);
    face.panel(l, SHOP - 1.22, r, SHOP - 1.05, 0.62, i % 2 ? LOOK.awningPale : cloth, 0.9);
  }
}

/** A tall sign hanging down the wall, readable from along the street. */
export function hangingSign(face, a, y, rng) {
  const color = rng.pick(LOOK.awnings);
  face.slab(a - 0.45, y, a + 0.45, y + 5.2, 0.1, 0.34, color, 1.1);
  face.slab(a - 0.34, y + 0.12, a + 0.34, y + 5.08, 0.34, 0.37, color, 0.7);
  for (let i = 0; i < 5; i++) {
    face.slab(a - 0.22, y + 0.35 + i * 0.96, a + 0.22, y + 1.05 + i * 0.96, 0.37, 0.41, LOOK.awningPale, 1);
    face.panel(a - 0.1, y + 0.55 + i * 0.96, a + 0.1, y + (i % 2 ? 0.72 : 0.9) + i * 0.96, 0.415, color, 0.7);
  }
  for (const at of [0.5, 4.5]) face.slab(a - 0.08, y + at, a + 0.08, y + at + 0.12, 0, 0.1, LOOK.metalDark);
}
