// Puts a whole building together: works out which walls can be seen, then dresses each one.
import { LOOK } from '../../config/look.js';
import { createRng } from '../../core/rng.js';
import { baysOf, rowsOf } from '../../city/storeys.js';
import { UV } from '../atlas/atlas.js';
import { blankBay, groundBay, windowBay } from './bays.js';
import { createFace, SIDES, wallOf } from './face.js';
import { SHOP, STYLES } from './styles.js';
import { tornWall } from './torn.js';
import { corners, crown, drainpipe, fireEscape, hangingSign, ladder, ledges, shopSign } from './trim.js';

const TOUCH = 0.05;

/** The parts of a wall not covered by a neighbour at least as tall. */
function openSpans(b, side, others) {
  const { plane, from, to } = wallOf(b, side);
  const alongX = side[0] === 'z';
  let spans = [[from, to]];
  for (const o of others) {
    if (o === b || o.y1 < b.y1) continue;
    const [lo, hi, near, far] = alongX ? [o.x0, o.x1, o.z0, o.z1] : [o.z0, o.z1, o.x0, o.x1];
    if (plane < near - TOUCH || plane > far + TOUCH) continue;
    spans = spans.flatMap(([l, r]) => (hi <= l || lo >= r ? [[l, r]] : [[l, lo], [hi, r]]));
  }
  return { plane, spans: spans.filter(([l, r]) => r - l > 0.5) };
}

/** Does `o` share the whole of this wall? */
function touching(b, side, o) {
  if (side[0] === 'x') return Math.abs((side[1] === '+' ? o.x0 - b.x1 : o.x1 - b.x0)) < TOUCH
    && Math.abs(o.z0 - b.z0) < 1;
  return Math.abs((side[1] === '+' ? o.z0 - b.z1 : o.z1 - b.z0)) < TOUCH && Math.abs(o.x0 - b.x0) < 1;
}

/** Height where this box first shows above a wider box around its foot. */
function footOf(b, others) {
  let foot = b.y0;
  for (const o of others) {
    if (o !== b && o.y1 < b.y1 && o.x0 <= b.x0 && o.x1 >= b.x1 && o.z0 <= b.z0 && o.z1 >= b.z1) {
      foot = Math.max(foot, o.y1);
    }
  }
  return foot;
}

function dressWall(face, b, foot, look, rng) {
  const bays = baysOf(face.length);
  const width = face.length / bays;
  const street = foot < 1;
  const { from, rows, each: rowHeight } = rowsOf(foot, b.y1);
  const busy = rng.next() < 0.62;
  for (let i = 0; i < bays; i++) {
    const a0 = i * width;
    const a1 = a0 + width;
    if (street) groundBay(face, { a0, a1, y0: 0, y1: SHOP }, look, rng, busy);
    for (let row = 0; row < rows; row++) {
      const bay = { a0, a1, y0: from + row * rowHeight, y1: from + (row + 1) * rowHeight };
      if (width > 2.4) windowBay(face, bay, look, rng);
      else blankBay(face, bay, look);
    }
  }
  if (street) ledges(face, SHOP, rowHeight, rows, look);
  corners(face, from + (street ? 0.14 : 0), b.y1, look);
  crown(face, b.y1, look);
  if (!street || bays < 3) return;
  drainpipe(face, width * (1 + Math.floor(rng.next() * (bays - 1))), b.y1);
  if (busy) for (let i = 0; i + 1 < bays; i += 2) if (rng.next() < 0.7) {
    face.tag('sign', () => shopSign(face, i * width, (i + 2) * width, rng));
  }
  if (busy && rows > 2 && rng.next() < 0.55) {
    face.tag('sign', () => hangingSign(face, width * (rng.next() < 0.5 ? 1 : bays - 1), 5.4, rng));
  }
  if (!busy && rows > 2) fireEscape(face, width * (Math.floor(bays / 2) + 0.5), from, rowHeight, rows);
  if (!busy && rows <= 2) ladder(face, width, 1.2, b.y1);
}

/** `others` are the boxes around it that may hide its walls; `joined` says which of them can be knocked down. */
export function drawBuilding(q, b, others, joined = []) {
  const look = { style: b.style, trim: STYLES[b.style], hex: LOOK.walls[b.style] };
  const rng = createRng(Math.round(b.x0 * 311 + b.z0 * 73 + b.y1 * 17 + 90000));
  const foot = footOf(b, others);
  for (const side of SIDES) {
    const { plane, spans } = openSpans(b, side, others);
    for (const o of joined) if (o !== b && touching(b, side, o)) tornWall(q, side, plane, b, look);
    for (const [from, to] of spans) dressWall(createFace(q, side, plane, from, to), b, foot, look, rng);
  }
  roof(q, b, look);
  // Storeys built over a road show their undersides.
  if (b.y0 > 1 && !others.some((o) => o !== b && Math.abs(o.y1 - b.y0) < TOUCH)) underside(q, b);
}

function underside(q, { x0, x1, z0, z1, y0 }) {
  q.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], LOOK.pavement, 0.6);
  const [w, d] = [x1 - x0, z1 - z0];
  const alongX = w < d;
  const beams = Math.round((alongX ? d : w) / 3);
  for (let i = 0; i < beams; i++) {
    const at = (alongX ? z0 : x0) + ((i + 0.5) / beams) * (alongX ? d : w);
    const b = alongX ? { x0, x1, z0: at - 0.25, z1: at + 0.25 } : { x0: at - 0.25, x1: at + 0.25, z0, z1 };
    q.box({ ...b, y0: y0 - 0.45, y1: y0 }, LOOK.metalDark, 1.2, true);
    const [mx, mz] = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2];
    if (i % 2) q.box({ x0: mx - 0.5, x1: mx + 0.5, z0: mz - 0.2, z1: mz + 0.2, y0: y0 - 0.6, y1: y0 - 0.45 }, 0xffe3a0,
      1.3, true);
  }
}

function roof(q, b, look) {
  const { x0, x1, z0, z1, y1 } = b;
  const out = look.trim.crown;
  q.floor(x0, z0, x1, z1, y1, look.hex, 1.25);
  q.tiles(x0 + 0.6, z0 + 0.6, x1 - 0.6, z1 - 0.6, y1 + 0.025, 8, look.hex, 0.72, UV.extra('gravel'));
  // Mitred corners of the crown moulding.
  for (const [x, z] of [[x0 - out, z0 - out], [x1, z0 - out], [x0 - out, z1], [x1, z1]]) {
    q.box({ x0: x, x1: x + out, y0: y1 - 0.3, y1, z0: z, z1: z + out }, look.hex, 1.2, true);
  }
}
