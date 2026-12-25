// The arena's paint: concrete panels, arrows, hazard stripes, trusses, the crowd and rude banners.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { createRng } from '../../core/rng.js';

const SIZE = 1024;
const CELL = 256;
const EDGE = 1.5 / SIZE;
const DARK = '#2f2b35';
const CREAM = '#efe3c2';
const FONT = '92px Rustfang, Impact, "Arial Black", sans-serif';
const TILES = ['plain', 'panel', 'arrow', 'hazard', 'checker', 'truss', 'planks', 'crowd'];
const BANNERS = ['RUST BOWL', 'NO REFUNDS', 'DENTIST ON SITE', 'IT HOLDS. MOSTLY.', 'LAND IT OR WEAR IT',
  'OLD CARS, NEW HOLES', 'HOLD MY WRENCH', 'GRAVITY PAYS RENT'];

function rect(x, y, w, h) {
  const u = x / SIZE + EDGE;
  const v = 1 - (y + h) / SIZE + EDGE;
  return [u, v, u + w / SIZE - EDGE * 2, v + h / SIZE - EDGE * 2];
}

export const TILE = Object.fromEntries(TILES.map((name, i) => (
  [name, rect((i % 4) * CELL, Math.floor(i / 4) * CELL, CELL, CELL)])));
export const BANNER = BANNERS.map((_, i) => rect((i % 2) * 512, 512 + Math.floor(i / 2) * 128, 512, 128));

const poly = (c, points, fill) => {
  c.fillStyle = fill;
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.fill();
};

function grit(c, rng, w, h, count) {
  for (let i = 0; i < count; i++) {
    c.fillStyle = rng.next() < 0.6 ? 'rgba(40,34,46,0.13)' : 'rgba(255,255,255,0.5)';
    const s = rng.range(1, 5);
    c.fillRect(rng.range(0, w), rng.range(0, h), s, s);
  }
}

const PAINT = {
  plain: () => {},
  panel(c, rng) {
    grit(c, rng, CELL, CELL, 130);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = 'rgba(50,40,50,0.07)';
      const x = rng.range(10, 220);
      c.fillRect(x, 0, rng.range(6, 24), rng.range(60, 256));
    }
    c.strokeStyle = 'rgba(40,34,46,0.6)';
    c.lineWidth = 5;
    c.strokeRect(1, 1, CELL - 2, CELL - 2);
    c.fillStyle = 'rgba(40,34,46,0.55)';
    for (const [x, y] of [[22, 22], [234, 22], [22, 234], [234, 234]]) {
      c.beginPath();
      c.arc(x, y, 6, 0, 7);
      c.fill();
    }
  },
  arrow(c, rng) {
    PAINT.panel(c, rng);
    poly(c, [[30, 200], [128, 90], [226, 200], [226, 130], [128, 22], [30, 130]], CREAM);
    c.strokeStyle = DARK;
    c.lineWidth = 7;
    c.stroke();
  },
  hazard(c, rng) {
    c.fillStyle = CREAM;
    c.fillRect(0, 0, CELL, CELL);
    for (let i = -2; i < 5; i++) poly(c, [[i * 85, CELL], [i * 85 + 42, CELL], [i * 85 + 170, 0], [i * 85 + 128, 0]],
    DARK);
    grit(c, rng, CELL, CELL, 90);
  },
  checker(c, rng) {
    c.fillStyle = CREAM;
    c.fillRect(0, 0, CELL, CELL);
    c.fillStyle = DARK;
    for (let i = 0; i < 16; i++) if ((i + Math.floor(i / 4)) % 2) c.fillRect((i % 4) * 64, Math.floor(i / 4) * 64, 64,
    64);
    grit(c, rng, CELL, CELL, 80);
  },
  truss(c) {
    c.fillStyle = '#4a4550';
    c.fillRect(0, 0, CELL, CELL);
    c.strokeStyle = '#ffffff';
    c.lineWidth = 26;
    c.beginPath();
    for (const [x0, y0, x1, y1] of [[0, 0, 256, 256], [256, 0, 0, 256]]) {
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
    }
    c.stroke();
    c.lineWidth = 40;
    c.strokeRect(0, 0, CELL, CELL);
    c.strokeStyle = DARK;
    c.lineWidth = 3;
    c.strokeRect(20, 20, 216, 216);
  },
  planks(c, rng) {
    for (let i = 0; i < 6; i++) {
      c.fillStyle = `rgba(50,40,40,${rng.range(0.02, 0.2)})`;
      c.fillRect(0, i * 43, CELL, 43);
      c.fillStyle = 'rgba(40,30,40,0.7)';
      c.fillRect(0, i * 43, CELL, 4);
      const joint = rng.range(20, 230);
      c.fillRect(joint, i * 43, 4, 43);
      c.fillRect(joint - 12, i * 43 + 18, 6, 6);
      c.fillRect(joint + 12, i * 43 + 18, 6, 6);
    }
    grit(c, rng, CELL, CELL, 60);
  },
  crowd(c, rng) {
    c.fillStyle = '#4b4452';
    c.fillRect(0, 0, CELL, CELL);
    const coats = ['#8a867c', '#7c8467', '#6f6078', '#9a8f7e', '#64797b', '#b7a26a', '#cfc3a0'];
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 8; i++) {
        const x = i * 32 + (row % 2) * 16 + rng.range(-3, 3);
        const y = 18 + row * 50 + rng.range(-5, 5);
        c.fillStyle = rng.pick(coats);
        c.fillRect(x, y + 16, 25, 34);
        if (rng.next() < 0.3) c.fillRect(x + 20, y - 8, 7, 30);
        c.fillStyle = rng.pick(['#d8b48c', '#8a5d44', '#b98962', '#8d8894']);
        c.fillRect(x + 5, y, 15, 17);
        c.fillStyle = DARK;
        c.fillRect(x + 5, y - 3, 15, 6);
      }
      c.fillStyle = '#38323f';
      c.fillRect(0, row * 50 + 62, CELL, 8);
    }
  },
};

function paintBanner(c, rng, words, i) {
  const pale = i % 2 === 0;
  c.fillStyle = pale ? '#cfc3a0' : '#4f6b6c';
  c.fillRect(0, 0, 512, 128);
  c.strokeStyle = DARK;
  c.lineWidth = 12;
  c.strokeRect(6, 6, 500, 116);
  c.font = FONT;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = pale ? DARK : CREAM;
  c.fillText(words, 256, 70, 460);
  grit(c, rng, 512, 128, 130);
}

export function createArenaAtlas() {
  const el = document.createElement('canvas');
  el.width = SIZE;
  el.height = SIZE;
  const c = el.getContext('2d');
  const rng = createRng(64);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, SIZE, SIZE);
  const cell = (x, y, w, h, paint) => {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.rect(0, 0, w, h);
    c.clip();
    paint();
    c.restore();
  };
  TILES.forEach((name, i) => (
    cell((i % 4) * CELL, Math.floor(i / 4) * CELL, CELL, CELL, () => PAINT[name](c, rng))));
  BANNERS.forEach((words, i) => (
    cell((i % 2) * 512, 512 + Math.floor(i / 2) * 128, 512, 128, () => paintBanner(c, rng, words, i))));
  const map = new CanvasTexture(el);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
