// One big texture painted in code that covers every building: walls, windows, shopfronts and signs.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { createRng } from '../../core/rng.js';
import { paintShop, SHOP_KINDS } from './shops.js';
import { NEON_SIGNS, paintExtra, paintNeon, paintSign, SIGNS } from './signs.js';
import { paintWall } from './walls.js';
import { paintWindow } from './windows.js';

const SIZE = 2048;
const GRID = 8;
export const CELL = SIZE / GRID;
const EDGE = 1.5 / SIZE; // keeps neighbouring cells from bleeding in

const ROWS = { wall: 0, window: 1, shop: 4, sign: 5, extra: 7 };
const EXTRAS = ['plain', 'gravel', 'far', 'grille', 'ribs', 'hazard', 'posters', 'graffiti'];

function rect(col, row, wide = 1, high = 1) {
  const u0 = col / GRID + EDGE;
  const v1 = 1 - row / GRID - EDGE;
  return [u0, v1 - high / GRID + EDGE * 2, u0 + wide / GRID - EDGE * 2, v1];
}

/** Where things live in the texture, as [u0, v0, u1, v1]. */
export const UV = {
  wall: (style) => rect(style, ROWS.wall),
  window: (style, mood) => rect((style * 4 + mood) % GRID, ROWS.window + Math.floor((style * 4 + mood) / GRID)),
  shop: (kind) => rect(SHOP_KINDS.indexOf(kind), ROWS.shop),
  sign: (i) => rect((i % 4) * 2, ROWS.sign + Math.floor(i / 4) / 2, 2, 0.5),
  extra: (name) => rect(EXTRAS.indexOf(name), ROWS.extra),
};

/** Cuts a smaller piece out of a UV rectangle, in fractions from its lower left corner. */
export function cutUV([u0, v0, u1, v1], a, b, c, d) {
  const w = u1 - u0;
  const h = v1 - v0;
  return [u0 + w * a, v0 + h * b, u0 + w * c, v0 + h * d];
}

export function createCityAtlas() {
  const el = document.createElement('canvas');
  el.width = SIZE;
  el.height = SIZE;
  const c = el.getContext('2d');
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, SIZE, SIZE);
  const rng = createRng(2077);
  const paintCell = (col, row, wide, high, paint) => {
    c.save();
    c.translate(col * CELL, row * CELL);
    c.beginPath();
    c.rect(0, 0, wide * CELL, high * CELL);
    c.clip();
    paint(c, rng);
    c.restore();
  };
  for (let style = 0; style < 6; style++) {
    paintCell(style, ROWS.wall, 1, 1, () => paintWall(c, rng, style));
    for (let mood = 0; mood < 4; mood++) {
      const i = style * 4 + mood;
      paintCell(i % GRID, ROWS.window + Math.floor(i / GRID), 1, 1, () => paintWindow(c, rng, style, mood));
    }
  }
  SHOP_KINDS.forEach((kind, i) => paintCell(i, ROWS.shop, 1, 1, () => paintShop(c, rng, kind)));
  [...SIGNS, ...NEON_SIGNS].forEach((sign, i) => paintCell((i % 4) * 2, ROWS.sign + Math.floor(i / 4) / 2, 2, 0.5,
    () => (i < SIGNS.length ? paintSign : paintNeon)(c, rng, sign)));
  EXTRAS.forEach((name, i) => paintCell(i, ROWS.extra, 1, 1, () => paintExtra(c, rng, name)));
  const map = new CanvasTexture(el);
  map.userData.cityFacade = true;
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
