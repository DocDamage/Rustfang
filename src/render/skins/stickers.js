// Pictures to stick on a machine, all drawn by the same shaky hand. Each is square.
import { CREAM, text, wearAway } from './lettering.js';
import { DARK } from './marks.js';

const FULL = Math.PI * 2;

const fillWith = (c, color, path) => {
  c.fillStyle = color;
  c.beginPath();
  path(c);
  c.fill();
};

/** The same shape twice: once a little bigger in ink, then in its own colour. */
function inked(c, color, path, line = 26) {
  c.lineJoin = 'round';
  c.lineWidth = line;
  c.strokeStyle = DARK;
  c.beginPath();
  path(c);
  c.stroke();
  fillWith(c, color, path);
}

const dot = (x, y, r) => (c) => c.arc(x, y, r, 0, FULL);
const lines = (points) => (c) => {
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
};

function skull(c) {
  const head = (p) => {
    p.moveTo(150, 372);
    p.bezierCurveTo(20, 320, 40, 60, 256, 56);
    p.bezierCurveTo(472, 60, 492, 320, 362, 372);
    p.lineTo(354, 462);
    p.lineTo(158, 462);
    p.closePath();
  };
  inked(c, CREAM, head);
  for (const x of [168, 344]) fillWith(c, DARK, (p) => p.ellipse(x, 246, 58, 66, x < 256 ? 0.25 : -0.25, 0, FULL));
  fillWith(c, DARK, lines([[256, 290], [226, 348], [286, 348]]));
  for (const x of [200, 238, 276, 314]) c.fillRect(x - 5, 386, 10, 80);
}

function heart(c) {
  inked(c, '#7c3348', (p) => {
    p.moveTo(256, 470);
    p.bezierCurveTo(-60, 250, 60, 20, 256, 142);
    p.bezierCurveTo(452, 20, 572, 250, 256, 470);
  });
  inked(c, CREAM, lines([[20, 220], [492, 190], [470, 246], [496, 296], [16, 326], [44, 272]]), 16);
  text(c, 'MUM', 256, 262, 96, DARK, { width: 260 });
}

function eight(c) {
  fillWith(c, DARK, dot(256, 256, 238));
  fillWith(c, '#4f4657', dot(196, 178, 96));
  fillWith(c, DARK, dot(214, 200, 96));
  fillWith(c, CREAM, dot(268, 250, 112));
  text(c, '8', 268, 262, 180, DARK, { width: 130 });
}

function flame(c) {
  const lick = (k, x = 256, y = 480) => (p) => {
    p.moveTo(x - 170 * k, y);
    p.bezierCurveTo(x - 270 * k, y - 200 * k, x - 120 * k, y - 230 * k, x - 130 * k, y - 360 * k);
    p.bezierCurveTo(x - 50 * k, y - 300 * k, x - 30 * k, y - 280 * k, x + 10 * k, y - 460 * k);
    p.bezierCurveTo(x + 90 * k, y - 330 * k, x + 80 * k, y - 270 * k, x + 140 * k, y - 340 * k);
    p.bezierCurveTo(x + 130 * k, y - 210 * k, x + 260 * k, y - 190 * k, x + 170 * k, y);
    p.closePath();
  };
  inked(c, '#c8662c', lick(1));
  fillWith(c, '#efb53c', lick(0.68, 260));
  fillWith(c, CREAM, lick(0.36, 264));
}

function bomb(c) {
  inked(c, '#3a3542', dot(226, 306, 160), 30);
  fillWith(c, '#5f5a68', dot(172, 250, 44));
  inked(c, '#5f5a68', lines([[300, 166], [352, 214], [390, 172], [340, 124]]), 18);
  c.strokeStyle = CREAM;
  c.lineWidth = 16;
  c.beginPath();
  c.moveTo(366, 148);
  c.bezierCurveTo(400, 90, 440, 150, 446, 80);
  c.stroke();
  const star = Array.from({ length: 16 }, (_, i) => {
    const r = i % 2 ? 26 : 62;
    return [446 + Math.sin((i / 16) * FULL) * r, 66 + Math.cos((i / 16) * FULL) * r];
  });
  inked(c, '#efb53c', lines(star), 12);
}

function duck(c) {
  inked(c, '#dfae3a', (p) => {
    p.moveTo(60, 270);
    p.bezierCurveTo(110, 320, 150, 300, 210, 282);
    p.bezierCurveTo(170, 190, 200, 70, 316, 70);
    p.bezierCurveTo(430, 74, 440, 200, 376, 262);
    p.bezierCurveTo(470, 300, 460, 450, 260, 450);
    p.bezierCurveTo(100, 450, 50, 390, 60, 270);
  });
  inked(c, '#c8662c', lines([[404, 146], [502, 160], [488, 204], [402, 204]]), 16);
  fillWith(c, DARK, dot(338, 144, 20));
  fillWith(c, CREAM, dot(344, 138, 7));
  c.strokeStyle = DARK;
  c.lineWidth = 14;
  c.beginPath();
  c.arc(230, 340, 74, 0.2, 2.4);
  c.stroke();
}

function sold(c) {
  inked(c, CREAM, lines([[36, 120], [470, 84], [482, 390], [48, 424]]), 22);
  text(c, 'FOR SALE', 258, 188, 92, DARK, { width: 380 });
  text(c, 'ONE CAREFUL', 262, 276, 56, DARK, { width: 360 });
  text(c, 'OWNER', 262, 350, 70, DARK, { width: 260 });
  c.strokeStyle = '#7c3348';
  c.lineWidth = 16;
  c.beginPath();
  c.moveTo(80, 292);
  c.lineTo(450, 256);
  c.stroke();
}

function eye(c) {
  const lid = (p) => {
    p.moveTo(14, 266);
    p.bezierCurveTo(130, 90, 382, 90, 498, 266);
    p.bezierCurveTo(382, 420, 130, 420, 14, 266);
  };
  inked(c, CREAM, lid);
  c.save();
  c.beginPath();
  lid(c);
  c.clip();
  fillWith(c, '#6b7d3a', dot(256, 250, 104));
  fillWith(c, DARK, (p) => p.ellipse(256, 250, 30, 98, 0, 0, FULL));
  c.strokeStyle = '#7c3348';
  c.lineWidth = 7;
  for (const [x, y, tx, ty] of [[40, 266, 130, 230], [60, 300, 140, 296], [470, 262, 390, 226], [452, 300, 372, 300]]) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(tx, ty);
    c.stroke();
  }
  c.restore();
  fillWith(c, DARK, lines([[20, 200], [252, 96], [250, 140], [44, 238]]));
  fillWith(c, DARK, lines([[492, 200], [262, 96], [262, 140], [468, 238]]));
}

const worn = (paint) => ({ aspect: 1, paint(c, rng) {
  paint(c);
  wearAway(c, rng, 36, 8);
} });

/** The board over the ticket booth. */
const booth = { aspect: 5, paint(c, rng, w, h) {
  c.fillStyle = CREAM;
  c.fillRect(0, 0, w, h);
  text(c, 'TICKETS', w / 2, h * 0.55, h * 0.86, '#74343f', { width: w * 0.9 });
} };

export const STICKERS = Object.fromEntries(Object.entries({ skull, heart, eight, flame, bomb, duck, sold, eye })
  .map(([name, paint]) => [`stuck-${name}`, worn(paint)]));
STICKERS['till-sign'] = booth;
