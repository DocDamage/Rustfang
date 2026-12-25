// Gallows' own sign-writing: door panel, name boards, slogan, roundel, seized number plates and appeal letters.
import { CREAM, sticker, text, wearAway } from '../../render/skins/lettering.js';
import { DARK } from '../../render/skins/marks.js';

const YELLOW = '#e2b13a';
const BLUE = '#1b5fb0';
const STEEL = '#b9b4a8';

function stripes(c, x, y, w, h, step = 44) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = YELLOW;
  c.fillRect(x, y, w, h);
  c.fillStyle = DARK;
  for (let at = x - h - step; at < x + w; at += step) {
    c.beginPath();
    [[at, y + h], [at + step / 2, y + h], [at + step / 2 + h, y], [at + h, y]].forEach(([a, b]) => c.lineTo(a, b));
    c.fill();
  }
  c.restore();
}

/** A crane hook in outline, `size` tall. */
function hookSign(c, x, y, size, color) {
  c.save();
  c.translate(x, y);
  c.strokeStyle = color;
  c.lineCap = 'round';
  c.lineWidth = size * 0.17;
  c.beginPath();
  c.moveTo(0, -size * 0.5);
  c.lineTo(0, -size * 0.12);
  c.arc(0, size * 0.16, size * 0.27, -Math.PI / 2, Math.PI * 0.95);
  c.stroke();
  c.fillStyle = color;
  c.beginPath();
  c.arc(0, -size * 0.5, size * 0.13, 0, 7);
  c.fill();
  c.restore();
}

function door(c, rng, w, h) {
  c.strokeStyle = CREAM;
  c.lineWidth = 7;
  c.beginPath();
  c.roundRect(16, 14, w - 32, h - 28, 26);
  c.stroke();
  text(c, 'GALLOWS', w * 0.5, h * 0.29, h * 0.37, CREAM, { width: w * 0.86, edge: 14 });
  hookSign(c, w * 0.14, h * 0.7, h * 0.36, YELLOW);
  text(c, 'TOWING', w * 0.55, h * 0.61, h * 0.23, YELLOW, { width: w * 0.6, edge: 10 });
  text(c, 'NO TEARS, NO CREDIT', w * 0.57, h * 0.82, h * 0.13, CREAM, { width: w * 0.68 });
  wearAway(c, rng, 46, 8);
}

function name(c, rng, w, h) {
  text(c, 'GALLOWS', w * 0.5, h * 0.54, h * 0.98, CREAM, { width: w * 0.7, edge: h * 0.1 });
  stripes(c, 0, h * 0.14, w * 0.1, h * 0.72, 30);
  stripes(c, w * 0.9, h * 0.14, w * 0.1, h * 0.72, 30);
  wearAway(c, rng, 34, 7);
}

function slogan(c, rng, w, h) {
  stripes(c, 0, 0, w, h * 0.1, 24);
  stripes(c, 0, h * 0.9, w, h * 0.1, 24);
  text(c, 'YOU PARK IT', w * 0.5, h * 0.33, h * 0.4, CREAM, { width: w * 0.9 });
  text(c, 'WE TAKE IT', w * 0.5, h * 0.7, h * 0.42, YELLOW, { width: w * 0.9 });
  wearAway(c, rng, 34, 7);
}

function clock(c, rng) {
  for (const [r, color] of [[250, DARK], [234, YELLOW], [214, DARK], [200, CREAM]]) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(256, 256, r, 0, 7);
    c.fill();
  }
  text(c, '24', 256, 212, 230, DARK, { width: 300 });
  text(c, 'HOURS', 256, 356, 96, BLUE, { width: 260 });
  text(c, 'OUR CLOCK', 256, 418, 36, DARK, { width: 180 });
  wearAway(c, rng, 52, 11);
}

/** The number plates of people who only popped in for a minute. */
function plates(c, rng, w, h) {
  const row = [['B4D LUK', CREAM, DARK], ['OOPS 1', YELLOW, DARK], ['MY C4R', BLUE, CREAM], ['2 L8', CREAM, BLUE],
    ['WAAAH', '#4f6b57', CREAM], ['GONE 5', CREAM, DARK], ['1 MIN', YELLOW, DARK], ['POSH 1', DARK, CREAM]];
  row.forEach(([words, back, front], i) => {
    const wide = w * 0.235;
    const x = (i % 4) * w * 0.247 + rng.range(2, 8);
    const y = Math.floor(i / 4) * h * 0.49 + rng.range(6, 12);
    sticker(c, x, y, wide, h * 0.38, back, front, words, rng.range(-0.07, 0.07));
    c.fillStyle = STEEL;
    for (const at of [0.12, 0.88]) {
      c.beginPath();
      c.arc(x + wide * at, y + h * 0.06, 5, 0, 7);
      c.fill();
    }
  });
  wearAway(c, rng, 30, 7);
}

function ticket(c, rng, w, h) {
  c.fillStyle = '#f6efd8';
  c.fillRect(0, 0, w, h);
  c.fillStyle = DARK;
  c.fillRect(0, 0, w, h * 0.2);
  text(c, 'APPEAL', w * 0.5, h * 0.11, h * 0.16, CREAM, { width: w * 0.86 });
  for (let i = 0; i < 6; i++) {
    c.fillStyle = '#7d7684';
    c.fillRect(w * 0.1, h * (0.28 + i * 0.07), w * rng.range(0.5, 0.8), h * 0.025);
  }
  c.save();
  c.translate(w * 0.5, h * 0.8);
  c.rotate(-0.16);
  c.strokeStyle = BLUE;
  c.lineWidth = 11;
  c.strokeRect(-w * 0.4, -h * 0.1, w * 0.8, h * 0.2);
  text(c, 'DENIED', 0, 4, h * 0.17, BLUE, { width: w * 0.7 });
  c.restore();
}

export const DECALS = {
  gallowsDoor: { aspect: 1.87, paint: door }, gallowsName: { aspect: 5.6, paint: name },
  gallowsSlogan: { aspect: 5, paint: slogan }, gallowsClock: { aspect: 1, paint: clock },
  gallowsPlates: { aspect: 4.4, paint: plates }, gallowsTicket: { aspect: 0.76, paint: ticket },
};
