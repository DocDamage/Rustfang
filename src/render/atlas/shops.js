// Ground floor fronts: shop windows, doors, shutters and garage doors.
import { fill, frame, glare, hatch, INK, shape, stroke } from './ink.js';

const FULL = 256;

export const SHOP_KINDS = ['goods', 'diner', 'shutter', 'tagged', 'door', 'glassDoor', 'garage', 'vents'];

function display(c, rng, back, low) {
  fill(c, back, 0, 0, FULL, FULL);
  fill(c, '#00000033', 0, 0, FULL, 46);
  fill(c, low, 0, 196, FULL, 60);
  stroke(c, rng, 0, 196, FULL, 196, 5);
}

function slats(c, rng, color) {
  fill(c, color, 0, 0, FULL, FULL);
  for (let y = 0; y < FULL; y += 18) {
    fill(c, '#ffffff22', 0, y + 2, FULL, 4);
    fill(c, '#00000040', 0, y + 14, FULL, 4);
  }
  hatch(c, rng, 30, 6, 90, 9, '#00000050');
}

function scrawl(c, text, x, y, size, color, lean) {
  c.save();
  c.translate(x, y);
  c.rotate(lean);
  c.font = `${size}px Rustfang, Impact, "Arial Black", sans-serif`;
  c.textAlign = 'center';
  c.lineWidth = 12;
  c.lineJoin = 'round';
  c.strokeStyle = INK;
  c.strokeText(text, 0, 0);
  c.fillStyle = color;
  c.fillText(text, 0, 0);
  c.restore();
}

const PAINT = {
  goods: (c, rng) => {
    display(c, rng, '#46505a', '#6a6158');
    for (let shelf = 0; shelf < 2; shelf++) {
      const y = 118 + shelf * 76;
      fill(c, '#2b2730', 10, y, 236, 6);
      for (let x = 16; x < 228;) {
        const w = rng.range(14, 34);
        const h = rng.range(22, 54);
        fill(c, INK, x - 2, y - h - 2, w + 4, h + 2);
        fill(c, rng.pick(['#9a8f6c', '#7d8a72', '#80708c', '#b3aa92', '#6d7f82']), x, y - h, w, h);
        x += w + rng.range(5, 16);
      }
    }
    glare(c, 0, 0, FULL, 196, '#ffffff2e');
    shape(c, '#d9cfa2', [[150, 20], [236, 14], [240, 50], [154, 56]]);
    c.fillStyle = INK;
    c.font = '27px Rustfang, Impact, sans-serif';
    c.fillText('SALE?', 164, 46);
  },
  diner: (c, rng) => {
    display(c, rng, '#c9ad68', '#59606a');
    fill(c, '#e6d08e', 0, 40, FULL, 70);
    for (const x of [40, 128, 216]) {
      stroke(c, rng, x, 0, x, 46, 4);
      shape(c, INK, [[x - 24, 66], [x - 9, 42], [x + 9, 42], [x + 24, 66]]);
      shape(c, '#f7ecc0', [[x - 18, 72], [x + 18, 72], [x + 12, 66], [x - 12, 66]]);
    }
    for (const x of [60, 150, 206]) {
      shape(c, '#43394b', [[x - 20, 196], [x - 18, 156], [x - 8, 146], [x - 11, 124], [x, 112], [x + 11, 124],
        [x + 8, 146], [x + 18, 156], [x + 20, 196]]);
    }
    glare(c, 0, 0, FULL, 196, '#ffffff24');
  },
  shutter: (c, rng) => {
    slats(c, rng, '#85888a');
    fill(c, '#55585c', 0, 236, FULL, 20);
    fill(c, INK, 114, 224, 28, 16);
  },
  tagged: (c, rng) => {
    slats(c, rng, '#77716f');
    scrawl(c, 'RUST', 128, 118, 92, '#a9b58a', -0.12);
    scrawl(c, 'FANG', 134, 200, 84, '#b39bc4', -0.08);
    for (const x of [70, 118, 190]) fill(c, '#a9b58a', x, 124, 5, rng.range(20, 60));
  },
  door: (c, rng) => {
    fill(c, '#5b6552', 0, 0, FULL, FULL);
    fill(c, '#37424a', 60, 24, 136, 74);
    glare(c, 60, 24, 136, 74);
    frame(c, rng, 60, 24, 136, 74, 7);
    for (const y of [118, 184]) {
      fill(c, '#4a5343', 50, y, 156, 54);
      frame(c, rng, 50, y, 156, 54, 5);
    }
    fill(c, '#cfc39a', 212, 132, 18, 34);
    frame(c, rng, 4, 4, 248, 248, 10);
  },
  glassDoor: (c, rng) => {
    fill(c, '#4a555c', 0, 0, FULL, FULL);
    glare(c, 0, 0, FULL, FULL, '#ffffff30');
    for (const x of [8, 132]) frame(c, rng, x, 8, 116, 240, 12, '#9a958a');
    fill(c, '#cfc39a', 108, 100, 8, 70);
    fill(c, '#cfc39a', 140, 100, 8, 70);
    shape(c, '#d9cfa2', [[30, 56], [90, 52], [92, 92], [32, 96]]);
    c.fillStyle = INK;
    c.font = '25px Rustfang, Impact, sans-serif';
    c.fillText('SHUT', 38, 84);
  },
  garage: (c, rng) => {
    fill(c, '#7b7a62', 0, 0, FULL, FULL);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        fill(c, row === 1 ? '#3b444c' : '#6b6a55', col * 62 + 8, row * 62 + 8, 50, 46);
        frame(c, rng, col * 62 + 8, row * 62 + 8, 50, 46, 4);
      }
    }
    for (let x = -20; x < FULL; x += 44) shape(c, '#c2a94e', [[x, 256], [x + 22, 256], [x + 38, 240], [x + 16, 240]]);
  },
  vents: (c, rng) => {
    fill(c, '#3b3740', 0, 0, FULL, FULL);
    for (let y = 12; y < 244; y += 22) {
      fill(c, '#7d7a80', 12, y, 232, 11);
      fill(c, INK, 12, y + 11, 232, 5);
    }
    stroke(c, rng, 128, 6, 128, 250, 9, '#5f5c64');
  },
};

export function paintShop(c, rng, kind) {
  PAINT[kind](c, rng);
  frame(c, rng, 3, 3, 250, 250, 9);
}
