// Pallbearer's own pictures: the firm's name, scrollwork, bumper stickers, and what is written on the coffin.
import { CREAM, sticker, text, wearAway } from '../../render/skins/lettering.js';
import { DARK, groove, rivet } from '../../render/skins/marks.js';

const PLUM = '#5b3a66';
const SERIF = 'Georgia, "Times New Roman", serif';
const serif = (size, style = '700') => ({ font: `${style} ${size}px ${SERIF}` });

/** One curl of scrollwork with a leaf on its back. */
function curl(c, x, y, r, way) {
  c.beginPath();
  for (let i = 0; i <= 26; i++) {
    const a = i * 0.27;
    const k = r * (1 - i / 32);
    c.lineTo(x + Math.cos(a) * k * way, y - Math.sin(a) * k);
  }
  c.stroke();
  c.beginPath();
  c.ellipse(x + r * 1.05 * way, y - r * 0.75, r * 0.5, r * 0.2, way * -0.8, 0, 7);
  c.fill();
}

function filigree(c, rng, w, h) {
  for (const [color, wide, shift] of [[DARK, 15, 3], ['#8c7a4e', 8, 0]]) {
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = wide;
    c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const x = w * (0.125 + i * 0.25);
      curl(c, x - w * 0.052 + shift, h * 0.52 + shift, h * 0.3, -1);
      curl(c, x + w * 0.052 + shift, h * 0.52 + shift, h * 0.3, 1);
    }
    for (const y of [0.07, 0.93]) c.fillRect(0, h * y - wide / 2 + shift, w, wide * 0.7);
  }
  wearAway(c, rng, 40, 6);
}

function script(c, rng, w, h) {
  text(c, 'Pallbearer & Sons', w * 0.36, h * 0.52, h, DARK, { width: w * 0.66, ...serif(h * 0.86, 'italic 700') });
  text(c, 'YOU STAB \u2019EM', w * 0.855, h * 0.32, h, PLUM, { width: w * 0.26, ...serif(h * 0.36) });
  text(c, 'WE SLAB \u2019EM', w * 0.855, h * 0.72, h, PLUM, { width: w * 0.26, ...serif(h * 0.36) });
  wearAway(c, rng, 34, 6);
}

function stickers(c, rng) {
  sticker(c, 20, 22, 286, 92, CREAM, DARK, 'HONK IF YOU\u2019RE NEXT', -0.03);
  sticker(c, 332, 26, 160, 96, PLUM, CREAM, 'DEAD SLOW', 0.06);
  sticker(c, 24, 146, 214, 92, DARK, CREAM, 'STIFF ON BOARD', 0.03);
  sticker(c, 262, 146, 228, 88, '#8c8a5e', DARK, 'ASHES 2 ASHES', -0.03);
  sticker(c, 22, 266, 300, 96, CREAM, PLUM, 'MY OTHER CAR IS AN URN', 0.02);
  sticker(c, 346, 262, 146, 104, '#cbb98a', DARK, 'BOO', -0.07);
  sticker(c, 30, 392, 196, 90, '#46505b', CREAM, 'NO U-TURNS', -0.03);
  sticker(c, 250, 392, 238, 88, CREAM, DARK, 'LAST TO LET YOU DOWN', 0.03);
  wearAway(c, rng, 54);
}

function sign(c, rng, w, h) {
  c.fillStyle = DARK;
  c.fillRect(0, 0, w, h);
  c.fillStyle = CREAM;
  c.fillRect(12, 12, w - 24, h - 24);
  c.strokeStyle = PLUM;
  c.lineWidth = 7;
  c.strokeRect(27, 27, w - 54, h - 54);
  text(c, 'ROOM FOR', w / 2, h * 0.24, h * 0.2, DARK, { width: w * 0.76 });
  text(c, 'ONE', w / 2, h * 0.51, h * 0.36, PLUM, { width: w * 0.7 });
  text(c, 'MORE', w / 2, h * 0.79, h * 0.24, DARK, { width: w * 0.7 });
  for (const [x, y] of [[0.09, 0.1], [0.91, 0.1], [0.09, 0.9], [0.91, 0.9]]) rivet(c, w * x, h * y, 11);
  wearAway(c, rng, 40);
}

function motto(c, rng, w, h) {
  text(c, 'NOTHING PERSONAL', w / 2, h * 0.52, h, DARK, { width: w * 0.94, ...serif(h * 0.74) });
  c.fillStyle = PLUM;
  for (const y of [0.05, 0.9]) c.fillRect(w * 0.03, h * y, w * 0.94, h * 0.045);
  wearAway(c, rng, 40, 7);
}

/** Coach lines, screws and weather streaks for the long bone panels. */
function panel(c, rng, w, h) {
  for (const inset of [10, 20]) {
    const line = [[inset, 8], [w - inset, 8], [w - inset, h - 8], [inset, h - 8], [inset, 8]];
    groove(c, line, inset > 10 ? 2 : 4, inset > 10 ? 0.6 : 0.9);
  }
  for (let i = 0; i < 9; i++) for (const x of [5, w - 5]) rivet(c, x, h * (0.06 + i * 0.11), 3.4);
  c.strokeStyle = '#6d5c43';
  for (let i = 0; i < 16; i++) {
    const [x, y] = [rng.range(12, w - 12), rng.range(0, h * 0.8)];
    c.globalAlpha = rng.range(0.15, 0.4);
    c.lineWidth = rng.range(1.5, 4);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + rng.range(-2, 2), y + rng.range(20, 110));
    c.stroke();
  }
  c.globalAlpha = 1;
}

export const DECALS = {
  pallbearerFiligree: { aspect: 5, paint: filigree }, pallbearerScript: { aspect: 8, paint: script },
  pallbearerStickers: { aspect: 1, paint: stickers }, pallbearerSign: { aspect: 1.1, paint: sign },
  pallbearerMotto: { aspect: 3.4, paint: motto },
  pallbearerPanel: { aspect: 0.2, paint: panel },
};
