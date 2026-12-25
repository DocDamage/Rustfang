// Grease Trap's hand-painted signs.
import { CREAM, sticker, text, wearAway } from '../../render/skins/lettering.js';
import { DARK } from '../../render/skins/marks.js';

const PINK = '#ff3f9e';
const PLUM = '#7c1d50';
const MUSTARD = '#dca52f';
const CHALK = '#efe9d6';
const HAND = '"Comic Sans MS", "Chalkboard SE", "Segoe Print", cursive';
const TAU = Math.PI * 2;

const chalk = (c, words, x, y, size, color = CHALK, width) => (
  text(c, words, x, y, size, color, { width, font: `700 ${size}px ${HAND}` }));

/** Fat drops running down from a line of lettering. */
function drips(c, rng, color, x0, x1, y, long, count) {
  c.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = x0 + ((x1 - x0) * (i + rng.range(0.1, 0.9))) / count;
    const [w, h] = [rng.range(4, 9), rng.range(0.25, 1) * long];
    c.beginPath();
    c.roundRect(x - w, y - w, w * 2, h, w);
    c.arc(x, y + h - w, w * 1.35, 0, TAU);
    c.fill();
  }
}

/** The name in greasy, sagging letters. */
function logo(c, rng, w, h) {
  c.save();
  c.translate(w / 2, 0);
  c.rotate(-0.035);
  c.lineJoin = 'round';
  for (const [grow, color] of [[1, DARK], [0, CREAM]]) {
    const edge = grow ? { edge: h * 0.12 } : {};
    text(c, 'GREASE', -w * 0.05, h * 0.27, h * 0.44, color, { width: w * 0.8, ...edge });
    drips(c, rng, color, -w * 0.4, w * 0.3, h * 0.42, h * 0.2 + grow * 6, 9);
    text(c, 'TRAP', w * 0.07, h * 0.71, h * 0.5, color, { width: w * 0.68, ...edge });
    drips(c, rng, color, -w * 0.22, w * 0.36, h * 0.88, h * 0.12, 7);
  }
  c.restore();
  sticker(c, w * 0.02, h * 0.6, w * 0.2, h * 0.13, MUSTARD, DARK, 'SINCE', -0.1);
  sticker(c, w * 0.02, h * 0.75, w * 0.2, h * 0.13, MUSTARD, DARK, 'TUESDAY', -0.1);
  wearAway(c, rng, 60, 8);
}

function menu(c, rng, w, h) {
  chalk(c, "TODAY'S SPECIAL", w / 2, h * 0.09, h * 0.1, MUSTARD, w * 0.88);
  text(c, 'YOU', w / 2, h * 0.3, h * 0.36, CHALK, { width: w * 0.7 });
  c.strokeStyle = CHALK;
  c.lineWidth = 5;
  for (const y of [0.475, 0.495]) {
    c.beginPath();
    c.moveTo(w * 0.12, h * y);
    c.lineTo(w * 0.88, h * (y + 0.008));
    c.stroke();
  }
  [['KNUCKLE SOUP', '4'], ['ROAD PIE', '6'], ['FRIED FENDER', '9'], ['SALAD', 'NO']].forEach(([dish, price], i) => {
    const y = h * (0.57 + i * 0.105);
    c.textAlign = 'left';
    chalk(c, dish, w * 0.4, y, h * 0.085, CHALK, w * 0.62);
    chalk(c, price, w * 0.86, y, h * 0.09, i === 3 ? MUSTARD : CHALK, w * 0.16);
  });
  wearAway(c, rng, 90, 5);
}

/** The inspector's certificate. He did not enjoy his visit. */
function grade(c, rng, w, h) {
  c.fillStyle = CREAM;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = PLUM;
  c.lineWidth = 12;
  c.strokeRect(18, 18, w - 36, h - 36);
  text(c, 'HEALTH GRADE', w / 2, h * 0.13, h * 0.1, PLUM, { width: w * 0.8 });
  text(c, 'F', w / 2, h * 0.47, h * 0.58, DARK);
  text(c, 'DO NOT EAT HERE', w / 2, h * 0.8, h * 0.075, PLUM, { width: w * 0.8 });
  chalk(c, 'or near here', w / 2, h * 0.89, h * 0.06, DARK, w * 0.7);
  c.globalAlpha = 0.5;
  c.strokeStyle = '#8a5a2a';
  c.lineWidth = 9;
  c.beginPath();
  c.arc(w * 0.74, h * 0.68, w * 0.17, 0.4, 5.9);
  c.stroke();
  c.globalAlpha = 1;
  wearAway(c, rng, 40, 8);
}

/** Paint a stain with a few splashes round it. */
function stain(c, rng, x, y, r, color, alpha) {
  c.fillStyle = color;
  c.globalAlpha = alpha;
  for (let i = 0; i < 9; i++) {
    const [a, far, k] = [rng.range(0, TAU), i ? rng.range(0.6, 1.5) : 0, i ? rng.range(0.1, 0.34) : 1];
    c.beginPath();
    c.ellipse(x + Math.cos(a) * r * far, y + Math.sin(a) * r * far, r * k, r * k * 0.84, a, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
}

function apron(c, rng, w, h) {
  stain(c, rng, w * 0.24, h * 0.7, 62, '#7a5426', 0.55);
  stain(c, rng, w * 0.78, h * 0.86, 50, '#b98a2c', 0.6);
  stain(c, rng, w * 0.7, h * 0.12, 34, '#5c6a34', 0.5);
  text(c, 'KISS', w / 2, h * 0.17, h * 0.2, PINK, { width: w * 0.62, edge: 10 });
  text(c, 'THE CROOK', w / 2, h * 0.36, h * 0.17, DARK, { width: w * 0.84 });
  // A greasy hand wiped down the front.
  c.fillStyle = '#5d3d1f';
  c.globalAlpha = 0.6;
  c.beginPath();
  c.ellipse(w * 0.62, h * 0.72, 44, 50, 0.2, 0, TAU);
  c.fill();
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.ellipse(w * 0.62 - 42 + i * 28, h * 0.6 - (i % 3) * 8, 11, 38, -0.16 + i * 0.12, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  wearAway(c, rng, 40, 10);
}

function notes(c, rng) {
  sticker(c, 20, 22, 270, 90, CREAM, DARK, 'LICENCE TO GRILL', -0.03);
  sticker(c, 318, 26, 170, 92, MUSTARD, DARK, 'CASH ONLY', 0.05);
  sticker(c, 26, 140, 200, 104, PLUM, CREAM, 'EAT OR BE', 0.03);
  sticker(c, 250, 144, 236, 96, DARK, MUSTARD, 'HONK IF HUNGRY', -0.03);
  sticker(c, 30, 274, 250, 84, '#5b6b4a', CREAM, 'NO RATS* HIRED', 0.02);
  sticker(c, 306, 268, 180, 100, CREAM, PLUM, 'TIPS OR TEETH', -0.05);
  sticker(c, 34, 390, 200, 92, MUSTARD, PLUM, 'BYO BUCKET', -0.04);
  sticker(c, 262, 398, 222, 84, CREAM, DARK, 'WE DELIVER PAIN', 0.03);
  wearAway(c, rng, 60);
}

export const DECALS = {
  greasetrapLogo: { aspect: 1.75, paint: logo }, greasetrapMenu: { aspect: 0.95, paint: menu },
  greasetrapGrade: { aspect: 0.78, paint: grade }, greasetrapApron: { aspect: 0.85, paint: apron },
  greasetrapNotes: { aspect: 1, paint: notes },
};
