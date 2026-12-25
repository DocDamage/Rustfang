// Ramps, pipes, bowls and loops: painted panels on top, solid sides or steel ribs behind.
import { profileLength } from '../../arena/surface.js';
import { ARENA_LOOK as HUE } from '../../config/arena-look.js';
import { TILE } from './arena-atlas.js';
import { drawBeam, framed } from './boxes.js';

const THICK = 0.55;
const PANEL = 3; // metres of surface per painted panel

const rowsFor = (c, size = PANEL) => Math.max(6, Math.round(profileLength(c) / size));
const colsFor = (wide) => Math.max(3, Math.round(wide / PANEL) | 1);

/** Two-tone panels with a pale band up the middle, arrows on it and a striped lip where wanted. */
function paintDeck(hex, rows, cols, { arrows = 3, lipEnd = false, lipStart = false, band = true } = {}) {
  const middle = (cols - 1) / 2;
  return (i, j) => {
    if ((lipEnd && i === rows - 1) || (lipStart && i === 0)) return [0xffffff, { uv: TILE.hazard }];
    const shade = 1 - ((i + j) % 2) * 0.07;
    if (band && j === middle) {
      const arrow = arrows && i % arrows === 1;
      return [arrow ? hex : HUE.pale, { shade: arrow ? 0.92 : shade, uv: arrow ? TILE.arrow : TILE.panel }];
    }
    return [hex, { shade, uv: TILE.panel }];
  };
}

const plain = (hex, shade) => () => [hex, { shade, uv: TILE.panel }];

function deckTop(q, place, x0, x1, z0, z1, y, hex) {
  const nx = Math.max(1, Math.round((x1 - x0) / 4));
  const nz = Math.max(1, Math.round((z1 - z0) / 4));
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const a = x0 + ((x1 - x0) * i) / nx;
      const b = x0 + ((x1 - x0) * (i + 1)) / nx;
      const c = z0 + ((z1 - z0) * j) / nz;
      const d = z0 + ((z1 - z0) * (j + 1)) / nz;
      q.quad([place(b, y, c), place(a, y, c), place(a, y, d), place(b, y, d)], hex,
        { shade: 1 - ((i + j) % 2) * 0.06, uv: TILE.panel });
    }
  }
}

/** Steel hoops round the outside of loops and tunnels. */
function ribs(q, c, count, skip = 0) {
  for (let i = skip; i < count - skip; i++) {
    const s = (i + 0.5) / count;
    const wide = 0.35 / profileLength(c);
    const steel = { shade: 0.95, uv: TILE.truss };
    q.sheet(c, { rows: 1, cols: 6, s0: s - wide, s1: s + wide, t0: -1.04, t1: 1.04, lift: -THICK - 0.15, back: true,
      paint: () => [HUE.steel, steel] });
  }
}

export const CURVED = {
  kicker(q, { curves: [c] }, p) {
    const rows = rowsFor(c, 1.7);
    const cols = colsFor(p.w);
    q.sheet(c, { rows, cols, paint: paintDeck(HUE.teal, rows, cols, { lipEnd: true }) });
    for (const t of [1, -1]) q.edge(c, t, { rows, low: p.y, hex: HUE.teal, shade: 0.62 });
    const place = framed({ x: p.x, z: p.z, yaw: c.yaw });
    const half = p.w / 2;
    const steps = Math.max(2, Math.round(p.w / 4));
    for (let i = 0; i < steps; i++) {
      const a = half - (p.w * i) / steps;
      const b = half - (p.w * (i + 1)) / steps;
      const [low, high, end] = [p.y, p.y + p.h, p.l / 2];
      q.quad([place(b, low, end), place(a, low, end), place(a, high, end), place(b, high, end)], HUE.plum,
        { shade: 0.85, uv: TILE.truss });
    }
  },
  hill(q, { curves: [c] }, p) {
    const rows = rowsFor(c, 1.6);
    const cols = colsFor(p.w);
    q.sheet(c, { rows, cols, paint: paintDeck(HUE.olive, rows, cols) });
    for (const t of [1, -1]) q.edge(c, t, { rows, low: p.y, hex: HUE.olive, shade: 0.62 });
  },
  quarter(q, { curves: [c] }, p) {
    const rows = rowsFor(c, 1.5);
    const cols = colsFor(p.w);
    q.sheet(c, { rows, cols, paint: paintDeck(HUE.concrete, rows, cols, { lipEnd: true }) });
    for (const t of [1, -1]) q.edge(c, t, { rows, low: p.y, hex: HUE.concrete, shade: 0.65 });
    const place = framed({ x: c.x, z: c.z, yaw: c.yaw });
    const half = p.w / 2;
    const top = p.y + p.h;
    deckTop(q, place, -half, half, p.h, p.h + p.l, top, HUE.teal);
    const back = p.h + p.l;
    drawBeam(q, { ...at(place, 0, back + 0.05), hx: half, hz: 0.06, y0: p.y, y1: top, yaw: c.yaw }, HUE.plum, 'panel',
    4);
    for (const side of [1, -1]) {
      drawBeam(q, { ...at(place, side * (half - 0.05), p.h + p.l / 2), hx: 0.06, hz: p.l / 2, y0: p.y, y1: top,
        yaw: c.yaw }, HUE.concrete, 'panel', 4);
    }
  },
  halfpipe(q, { curves: [c] }, p) {
    const rows = rowsFor(c, 1.8);
    const cols = colsFor(p.l);
    q.sheet(c, { rows, cols, paint: (i, j) => {
      if (i === 0 || i === rows - 1) return [0xffffff, { uv: TILE.hazard }];
      const stripe = j % 4 === 0;
      return [stripe ? HUE.pale : HUE.concrete, { shade: 1 - ((i + j) % 2) * 0.07, uv: TILE.panel }];
    } });
    for (const t of [1, -1]) q.edge(c, t, { rows, low: p.y, hex: HUE.concrete, shade: 0.62 });
    const place = framed({ x: p.x, z: p.z, yaw: c.yaw - Math.PI / 2 });
    const lip = p.w / 2 + p.h;
    for (const side of [1, -1]) {
      const inner = side * lip;
      const outer = side * (lip + 3);
      deckTop(q, place, Math.min(inner, outer), Math.max(inner, outer), -p.l / 2, p.l / 2, p.y + p.h, HUE.teal);
      drawBeam(q, { ...at(place, side * (lip + 1.5), 0), hx: 1.5, hz: p.l / 2, y0: p.y, y1: p.y + p.h - 0.02,
        yaw: c.yaw - Math.PI / 2 }, HUE.plum, 'panel', 4);
    }
  },
  bowl(q, { curves: [c] }, p) {
    const rows = rowsFor(c, 1.6);
    const cols = Math.max(24, Math.round(c.inner * 1.6));
    q.sheet(c, { rows, cols, paint: (i, j) => {
      if (i === rows - 1) return [0xffffff, { uv: TILE.hazard }];
      return [j % 6 === 0 ? HUE.pale : HUE.plum, { shade: 1.06 - ((i + j) % 2) * 0.07, uv: TILE.panel }];
    } });
    for (const t of [1, -1]) q.edge(c, t, { rows, low: p.y, hex: HUE.plum, shade: 0.7 });
    ringDeck(q, c, p, c.inner + p.h, 3, cols);
  },
  bank(q, { curves: [c] }, p) {
    const rows = rowsFor(c, 1.8);
    const cols = Math.max(9, Math.round((c.inner + p.w) * c.sweep * 0.7) | 1);
    q.sheet(c, { rows, cols, paint: (i, j) => {
      if (i === rows - 1) return [0xffffff, { uv: TILE.hazard }];
      return [i === Math.floor(rows / 2) ? HUE.pale : HUE.mustard, { shade: 1 - ((i + j) % 2) * 0.07, uv: TILE.panel }];
    } });
    for (const t of [1, -1]) q.edge(c, t, { rows, low: p.y, hex: HUE.mustard, shade: 0.62 });
    ringDeck(q, c, p, c.inner + p.w, 0.4, cols, c.tall);
  },
  loop(q, { curves: [c] }, p) {
    const rows = rowsFor(c, 2);
    const cols = colsFor(p.w);
    q.sheet(c, { rows, cols, paint: paintDeck(HUE.mustard, rows, cols, { arrows: 4 }) });
    q.sheet(c, { rows, cols: 2, lift: -THICK, back: true, paint: plain(HUE.plum, 0.85) });
    for (const t of [1, -1]) q.edge(c, t, { rows, thick: THICK, hex: HUE.pale });
    ribs(q, c, Math.round(rows / 3), 1);
    const place = framed({ x: c.x, z: c.z, yaw: c.yaw });
    for (const [share, way] of [[0.25, 1], [0.75, -1]]) {
      for (const side of [1, -1]) {
        drawBeam(q, { ...at(place, c.shift * share + side * (c.half + 0.7), way * (c.radius * 0.9)), hx: 0.45, hz: 0.45,
          y0: p.y, y1: p.y + c.radius * 1.35, yaw: c.yaw }, HUE.steel);
      }
      drawBeam(q, { ...at(place, c.shift * share, way * (c.radius + THICK + 0.9)), hx: c.half + 1.1, hz: 0.4,
        y0: p.y + c.radius - 0.4, y1: p.y + c.radius + 0.4, yaw: c.yaw }, HUE.steel);
    }
  },
  tunnel(q, { curves: [c] }, p) {
    const rows = Math.max(16, rowsFor(c, 2.2));
    const cols = colsFor(p.l);
    q.sheet(c, { rows, cols, paint: (i, j) => {
      const swirl = (i + j * 2) % rows < 2;
      return [swirl ? HUE.pale : HUE.teal, { shade: 1 - ((i + j) % 2) * 0.08, uv: TILE.panel }];
    } });
    q.sheet(c, { rows, cols, lift: -THICK, back: true, paint: (i, j) => [HUE.plum, { shade: j % 2 ? 0.8 : 0.95,
      uv: TILE.panel }] });
    for (const t of [1, -1]) q.edge(c, t, { rows, thick: THICK, hex: HUE.pale });
    const place = framed({ x: p.x, z: p.z, yaw: c.yaw - Math.PI / 2 });
    const feet = Math.max(2, Math.round(p.l / 14));
    for (let i = 0; i < feet; i++) {
      const along = -p.l / 2 + ((i + 0.5) * p.l) / feet;
      for (const side of [1, -1]) {
        const yaw = c.yaw - Math.PI / 2;
        const out = c.radius + THICK + 0.5;
        drawBeam(q, { ...at(place, side * c.radius * 0.88, along), hx: c.radius * 0.2, hz: 0.7, y0: p.y,
          y1: p.y + c.radius * 0.18, yaw }, HUE.steel);
        drawBeam(q, { ...at(place, side * out, along), hx: 0.4, hz: 0.7, y0: p.y, y1: p.y + c.radius * 1.1, yaw },
        HUE.steel);
      }
    }
  },
};

function at(place, across, along) {
  const [x, , z] = place(across, 0, along);
  return { x, z };
}

/** The walkway round the top of a bowl or bank, with its outer wall. */
function ringDeck(q, c, p, from, wide, cols, high = p.h) {
  const y = p.y + high;
  const place = framed({ x: p.x, z: p.z, yaw: c.yaw });
  const spot = (r, j, level) => {
    const a = c.sweep - (2 * c.sweep * j) / cols;
    return place(Math.sin(a) * r, level, Math.cos(a) * r);
  };
  for (let j = 0; j < cols; j++) {
    q.quad([spot(from, j, y), spot(from, j + 1, y), spot(from + wide, j + 1, y), spot(from + wide, j, y)], HUE.teal,
      { shade: j % 2 ? 0.94 : 1, uv: TILE.panel });
    const far = from + wide;
    q.quad([spot(far, j + 1, p.y), spot(far, j, p.y), spot(far, j, y), spot(far, j + 1, y)], HUE.concrete,
      { shade: j % 2 ? 0.8 : 0.9, uv: TILE.panel });
  }
  for (const [a, b] of [[0, 1], [cols, -1]]) {
    const corners = [spot(from + wide, a, p.y), spot(from, a, p.y), spot(from, a, y), spot(from + wide, a, y)];
    q.quad(b > 0 ? corners : corners.reverse(), HUE.concrete, { shade: 0.7 });
  }
}
