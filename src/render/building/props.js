// Everything solid that is not a building: roof machinery, water tanks, bridges, ramps, kerbs.
import { LOOK } from '../../config/look.js';
import { UV } from '../atlas/atlas.js';
import { createFace, SIDES, wallOf } from './face.js';

function eachFace(q, b, draw) {
  for (const side of SIDES) {
    const { plane, from, to } = wallOf(b, side);
    draw(createFace(q, side, plane, from, to), side);
  }
}

/** Air handling unit: fan grilles, louvres, feet and a bolted lid. */
function unit(q, b) {
  const color = LOOK.unit;
  const h = b.y1 - b.y0;
  eachFace(q, b, (f) => {
    f.panel(0, b.y0, f.length, b.y1, 0, color);
    f.slab(0, b.y0, f.length, b.y0 + 0.24, 0, 0.07, LOOK.metalDark);
    f.slab(0, b.y1 - 0.18, f.length, b.y1, 0, 0.09, color, 1.25);
    const count = Math.max(1, Math.round(f.length / (h * 0.95)));
    const step = f.length / count;
    const size = Math.min(step, h) * 0.36;
    const y = b.y0 + h * 0.53;
    for (let i = 0; i < count; i++) {
      const a = (i + 0.5) * step;
      f.slab(a - size, y - size, a + size, y + size, 0, 0.08, 0xffffff, 0.85, UV.extra(i % 2 ? 'ribs' : 'grille'));
      if (i) f.slab(i * step - 0.05, b.y0 + 0.24, i * step + 0.05, b.y1 - 0.18, 0, 0.05, color, 1.15);
    }
  });
  q.floor(b.x0, b.z0, b.x1, b.z1, b.y1, color, 1.1);
  const inset = 0.5;
  q.floor(b.x0 + inset, b.z0 + inset, b.x1 - inset, b.z1 - inset, b.y1 + 0.02, 0xffffff, 0.8, UV.extra('grille'));
}

/** Riveted water tank with a braced skirt. */
function tank(q, b) {
  const color = LOOK.tank;
  const base = b.y0 + 1.1;
  eachFace(q, b, (f) => {
    const n = Math.max(2, Math.round(f.length / 1.3));
    const step = f.length / n;
    f.panel(0, b.y0, f.length, base, -0.25, LOOK.metalDark, 0.6);
    for (let i = 0; i < n; i++) f.panel(i * step, base, (i + 1) * step, b.y1, 0, color, 1.1, UV.extra('ribs'));
    for (const y of [base, (base + b.y1) / 2, b.y1 - 0.2]) f.slab(0, y, f.length, y + 0.2, 0, 0.1, color, 1.4);
    for (let i = 0; i <= n; i++) {
      const a = Math.min(f.length - 0.2, Math.max(0, i * step - 0.1));
      f.slab(a, b.y0, a + 0.2, base, -0.25, 0, LOOK.metal, 0.9);
    }
    f.slab(0, b.y0 + 0.5, f.length, b.y0 + 0.62, -0.25, -0.06, LOOK.metal, 0.8);
  });
  q.tiles(b.x0, b.z0, b.x1, b.z1, b.y1, 1.6, color, 1.2, UV.extra('ribs'));
}

/** Girder bridge: hazard-striped edges, upright ribs, bolted flanges. */
function bridge(q, b) {
  const color = LOOK.bridge;
  eachFace(q, b, (f) => {
    f.panel(0, b.y0, f.length, b.y1, 0, color, 0.8);
    const tiles = Math.max(1, Math.round(f.length / 2));
    for (let i = 0; i < tiles; i++) {
      const a = (i / tiles) * f.length;
      f.slab(a, b.y1 - 0.5, a + f.length / tiles, b.y1, 0, 0.12, 0xffffff, 0.8, UV.extra('hazard'));
      f.slab(a, b.y0 + 0.3, a + 0.18, b.y1 - 0.5, 0, 0.1, color, 1.2);
      f.slab(a + 0.4, b.y0 + 0.75, a + f.length / tiles - 0.2, b.y1 - 0.95, 0, 0.05, color, 0.55);
    }
    f.slab(0, b.y0, f.length, b.y0 + 0.3, 0, 0.16, color, 1.25);
  });
  q.tiles(b.x0, b.z0, b.x1, b.z1, b.y1, 4, color, 1.1, UV.extra('gravel'));
  q.quad([b.x0, b.y0, b.z0], [b.x1, b.y0, b.z0], [b.x1, b.y0, b.z1], [b.x0, b.y0, b.z1], color, 0.55);
}

function pavement(q, b) {
  const color = LOOK.pavement;
  eachFace(q, b, (f) => {
    // Kerb stones.
    const count = Math.round(f.length / 2.4);
    for (let i = 0; i < count; i++) {
      const step = f.length / count;
      f.panel(i * step, 0, (i + 1) * step - 0.05, b.y1, 0, color, i % 5 ? 0.8 : 0.66);
      f.panel((i + 1) * step - 0.05, 0, (i + 1) * step, b.y1, 0, color, 0.35);
    }
  });
  q.tiles(b.x0, b.z0, b.x1, b.z1, b.y1, 4.6, color, 1, UV.wall(0));
  const edge = 0.35;
  for (const [x0, z0, x1, z1] of [[b.x0, b.z0, b.x1, b.z0 + edge], [b.x0, b.z1 - edge, b.x1, b.z1],
    [b.x0, b.z0, b.x0 + edge, b.z1], [b.x1 - edge, b.z0, b.x1, b.z1]]) {
    q.floor(x0, z0, x1, z1, b.y1 + 0.012, color, 1.22);
  }
}

const DRAW = { unit, tank, bridge, pavement };

export function drawProp(q, b) {
  DRAW[b.kind](q, b);
}
