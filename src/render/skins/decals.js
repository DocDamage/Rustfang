// Pictures stretched to fit one face: racing number, flames, stickers, dials. `aspect` is width over height.
import { CREAM, sticker, text, wearAway } from './lettering.js';
import { DARK, groove, hexBolt, louvres, PALE, rivet, SHEET } from './marks.js';

function roundel(c, rng) {
  for (const [r, color] of [[250, DARK], [234, CREAM], [204, DARK], [196, CREAM]]) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(256, 256, r, 0, 7);
    c.fill();
  }
  text(c, '13', 252, 272, 340, DARK, { width: 330 });
  wearAway(c, rng, 60, 12);
}

const LICKS = [[0, 0.62, 0.2], [0.17, 0.94, 0.16], [0.33, 0.55, 0.2],
  [0.52, 1, 0.18], [0.7, 0.66, 0.2], [0.87, 0.86, 0.15]];

const BIG_LICKS = [[-0.02, 0.7, 0.32], [0.3, 0.96, 0.34], [0.66, 0.76, 0.34]];

/** Tongues of flame running from the left edge. `w` and `h` are the picture's size. */
function flameShape(c, licks, w, h, grow, reach) {
  c.beginPath();
  c.moveTo(-20, -20);
  licks.forEach(([at, long, fat]) => {
    const y = (at + fat * 0.5) * h;
    const tip = w * long * reach;
    const half = fat * h * 0.5 + grow;
    c.lineTo(w * 0.1 * reach, y - half);
    c.bezierCurveTo(tip * 0.4, y - half * 1.5, tip * 0.6, y + half * 0.7, tip + grow, y - half * 0.5);
    c.bezierCurveTo(tip * 0.72, y + half * 1.5, tip * 0.38, y + half * 0.6, w * 0.13 * reach, y + half);
  });
  c.lineTo(-20, h + 20);
  c.closePath();
}

function flames(c, rng, w, h, licks = LICKS) {
  const thick = licks.length > 3 ? 1 : 1.5;
  for (const [inset, reach, color] of [[9, 1, DARK], [0, 0.96, '#5b3a66'], [-6, 0.82, '#efb53c'], [-14, 0.5, CREAM]]) {
    const grow = inset * thick;
    c.fillStyle = color;
    flameShape(c, licks, w, h, grow, reach);
    c.fill();
  }
  wearAway(c, rng, 46);
}

/** The same fire, turned so it runs down the sheet from its top edge. */
function flamesDown(c, rng, w, h) {
  c.translate(w, 0);
  c.rotate(Math.PI / 2);
  flames(c, rng, h, w, BIG_LICKS);
}

function script(c, rng, w, h) {
  c.transform(1, 0, -0.22, 1, h * 0.1, 0);
  text(c, 'HELLBLOCK', w * 0.5, h * 0.48, h * 0.82, CREAM, { width: w * 0.84, edge: h * 0.12 });
  c.fillStyle = CREAM;
  for (const [y, x] of [[0.9, 0.1], [0.97, 0.24]]) c.fillRect(w * x, h * y, w * 0.8, h * 0.04);
  wearAway(c, rng, 40, 7);
}

function stickers(c, rng) {
  sticker(c, 24, 20, 260, 92, CREAM, DARK, 'GRIT OIL', -0.04);
  sticker(c, 316, 30, 170, 80, '#4f6b57', CREAM, 'RUST-OFF', 0.05);
  sticker(c, 30, 142, 190, 100, '#5b3a66', '#e9c25a', 'MUDHOG', 0.03);
  sticker(c, 252, 146, 236, 86, DARK, CREAM, 'LUCKY GASKET', -0.02);
  sticker(c, 26, 274, 280, 84, '#e9c25a', DARK, 'TORQUE & SON', 0.02);
  sticker(c, 336, 262, 150, 104, CREAM, '#5b3a66', 'EELS!', -0.07);
  sticker(c, 40, 392, 180, 90, '#46606b', CREAM, 'BOLT BANK', -0.03);
  sticker(c, 254, 396, 230, 84, CREAM, DARK, 'NO REFUNDS', 0.03);
  wearAway(c, rng, 60);
}

function warning(c, rng, w, h) {
  c.fillStyle = DARK;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#e2b13a';
  c.fillRect(10, 10, w - 20, h - 20);
  c.fillStyle = DARK;
  for (let x = -60; x < w; x += 56) {
    c.beginPath();
    [[x, 66], [x + 28, 66], [x + 72, 10], [x + 44, 10]].forEach(([a, b]) => c.lineTo(a, b));
    c.fill();
  }
  text(c, 'MIND YOUR', w / 2, h * 0.47, h * 0.24, DARK, { width: w * 0.86 });
  text(c, 'FINGERS', w / 2, h * 0.75, h * 0.32, DARK, { width: w * 0.86 });
  wearAway(c, rng, 50);
}

function dials(c, rng, w, h) {
  for (let i = 0; i < 4; i++) {
    const [x, y, r] = [w * (0.13 + i * 0.247), h * 0.5, h * 0.42];
    for (const [k, color] of [[1.1, '#c9c2b2'], [0.98, DARK], [0.9, '#2c2733']]) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r * k, 0, 7);
      c.fill();
    }
    c.strokeStyle = CREAM;
    for (let n = 0; n <= 10; n++) {
      const a = 2.3 + n * 0.47;
      c.lineWidth = n % 5 ? 3 : 6;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82);
      c.lineTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62);
      c.stroke();
    }
    const needle = rng.range(2.6, 6);
    c.strokeStyle = '#ff9a3a';
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(needle) * r * 0.74, y + Math.sin(needle) * r * 0.74);
    c.stroke();
    rivet(c, x, y, 9);
  }
}

/** Raised lettering round a tyre wall. */
function tyre(c) {
  c.translate(256, 256);
  c.fillStyle = '#fff';
  c.strokeStyle = '#fff';
  for (const r of [181, 185, 226, 229]) {
    c.lineWidth = r===185 ? 1 : 2;
    c.beginPath();
    c.arc(0,0,r,0,Math.PI*2);
    c.stroke();
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const arc=(word,angle,size,spacing)=>{
    c.font = 'bold '+size+'px Arial, sans-serif';
    for (const [i,letter] of [...word].entries()) {
      c.save();
      c.rotate(angle + (i-(word.length-1)*.5)*spacing);
      c.fillText(letter,0,-206);
      c.restore();
    }
  };
  arc('MUDHOG',0,26,.125);
  arc('TUBELESS  •  RADIAL',Math.PI,14,.067);
  arc('RF  0819',1.56,12,.057);
  arc('ROTATION  →',-1.56,12,.055);
  for (let i=0;i<120;i++){
    c.rotate(Math.PI/60);
    c.fillRect(-.75,-238,1.5,6);
  }
}

/** Slanted streaks of sky across glass. */
function glare(c, rng, w, h) {
  c.fillStyle = '#c6d3d6';
  for (const [at, wide, alpha] of [[0.1, 0.13, 0.42], [0.26, 0.04, 0.42], [0.6, 0.2, 0.26], [0.83, 0.03, 0.3]]) {
    c.globalAlpha = alpha;
    c.beginPath();
    [[at + 0.16, 0], [at + 0.16 + wide, 0], [at + wide, 1], [at, 1]].forEach(([x, y]) => c.lineTo(x * w, y * h));
    c.fill();
  }
  c.globalAlpha = 1;
  c.strokeStyle = PALE;
  c.globalAlpha = 0.65;
  c.lineWidth = 2.5;
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.2;
    c.beginPath();
    c.moveTo(w * 0.78, h * 0.66);
    c.lineTo(w * 0.78 + Math.cos(a) * rng.range(20, 60), h * 0.66 + Math.sin(a) * rng.range(14, 46));
    c.stroke();
  }
  c.globalAlpha = 1;
}

/** Chalked-up knockouts, five to a bundle. */
function tally(c, rng, w, h) {
  c.strokeStyle = CREAM;
  c.lineCap = 'round';
  c.lineWidth = 13;
  for (let group = 0; group < 3; group++) {
    const left = w * (0.06 + group * 0.32);
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(left + i * w * 0.062 + rng.range(-4, 4), h * 0.16);
      c.lineTo(left + i * w * 0.062 + rng.range(-4, 4), h * 0.84);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(left - w * 0.03, h * 0.72);
    c.lineTo(left + w * 0.22, h * 0.26);
    c.stroke();
  }
  wearAway(c, rng, 50, 7);
}

function vent(c) {
  groove(c, [[14, 14], [498, 14], [498, 498], [14, 498], [14, 14]], 14);
  louvres(c, 62, 62, 388, 400, 7);
  for (const [x, y] of [[36, 36], [476, 36], [36, 476], [476, 476]]) hexBolt(c, x, y, 11);
}

export const DECALS = {
  roundel: { aspect: 1, paint: roundel }, flames: { aspect: 2.4, paint: flames },
  flamesDown: { aspect: 0.42, paint: flamesDown }, script: { aspect: 5, paint: script },
  stickers: { aspect: 1, paint: stickers }, warning: { aspect: 1.7, paint: warning },
  dials: { aspect: 4, paint: dials }, tyre: { aspect: 1, paint: tyre }, glare: { aspect: 2, paint: glare },
  tally: { aspect: 2, paint: tally }, vent: { aspect: 1, paint: vent },
};

/** Sets the canvas up so a painter can work in true proportions. */
export function paintDecal(c, rng, { aspect, paint }) {
  const [w, h] = aspect >= 1 ? [SHEET, SHEET / aspect] : [SHEET * aspect, SHEET];
  c.scale(SHEET / w, SHEET / h);
  paint(c, rng, w, h);
}
