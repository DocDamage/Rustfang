// Warbringer's stencils. All of it regulation, all of it inspected, none of it friendly.
import { CREAM, FONT, text, wearAway } from '../../render/skins/lettering.js';
import { DARK } from '../../render/skins/marks.js';

const GOLD = '#e0a820';
const STENCIL = `900 80px ${FONT}`;

const outline = (c, points) => {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
};

/** Three shells standing in a ring: his crest. `s` across. */
function crest(c, x, y, s, color) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = color;
  c.lineWidth = 0.055;
  c.beginPath();
  c.arc(0, 0, 0.45, 0, 7);
  c.stroke();
  c.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    c.save();
    c.rotate((i * Math.PI * 2) / 3);
    outline(c, [[0, -0.38], [0.06, -0.3], [0.08, -0.2], [0.08, -0.08], [-0.08, -0.08], [-0.08, -0.2], [-0.06, -0.3]]);
    outline(c, [[-0.1, -0.055], [0.1, -0.055], [0.055, -0.02], [-0.055, -0.02]]);
    c.restore();
  }
  c.restore();
}

/** Stencil bridges: thin bars left out of every letter. */
function bridges(c, w, h, count) {
  c.globalCompositeOperation = 'destination-out';
  for (let i = 1; i < count; i++) c.fillRect((w * i) / count, 0, h * 0.025, h);
  c.globalCompositeOperation = 'source-over';
}

function name(c, rng, w, h) {
  text(c, 'WARBRINGER', w * 0.5, h * 0.54, h * 0.82, CREAM, { width: w * 0.94 });
  bridges(c, w, h, 21);
  wearAway(c, rng, 40, 8);
}

function front(c, rng, w, h) {
  text(c, 'THIS SIDE', w * 0.5, h * 0.3, h * 0.4, GOLD, { width: w * 0.86 });
  text(c, 'TOWARD YOU', w * 0.5, h * 0.72, h * 0.4, GOLD, { width: w * 0.92 });
  wearAway(c, rng, 30, 7);
}

function mon(c, rng, w, h) {
  crest(c, w * 0.5, h * 0.5, h * 0.96, GOLD);
  wearAway(c, rng, 34, 8);
}

/** Five to a bundle, and a space left for whoever is reading. */
function tally(c, rng, w, h) {
  c.strokeStyle = CREAM;
  c.lineWidth = h * 0.06;
  for (let i = 0; i < 14; i++) {
    const x = w * (0.08 + Math.floor(i / 5) * 0.3 + (i % 5) * 0.045);
    c.beginPath();
    if (i % 5 === 4) {
      c.moveTo(x - w * 0.2, h * 0.72);
      c.lineTo(x - w * 0.01, h * 0.24);
    } else {
      c.moveTo(x, h * 0.2);
      c.lineTo(x + rng.range(-3, 3), h * 0.76);
    }
    c.stroke();
  }
  wearAway(c, rng, 22, 6);
}

function banner(c, rng, w, h) {
  c.fillStyle = '#2fae5a';
  c.fillRect(0, 0, w, h);
  c.fillStyle = DARK;
  c.fillRect(0, 0, w, h * 0.06);
  c.fillRect(0, h * 0.86, w, h * 0.14);
  crest(c, w * 0.5, h * 0.24, w * 0.74, CREAM);
  for (const [i, word] of ['BY', 'ORDER'].entries()) {
    text(c, word, w * 0.5, h * (0.52 + i * 0.17), h * 0.16, CREAM, { width: w * 0.82, font: STENCIL });
  }
  text(c, 'NO. 08', w * 0.5, h * 0.935, h * 0.08, GOLD, { width: w * 0.6 });
  wearAway(c, rng, 18, 9);
}

export const DECALS = {
  warName: { aspect: 4.6, paint: name }, warFront: { aspect: 2.4, paint: front }, warCrest: { aspect: 1, paint: mon },
  warTally: { aspect: 2.6, paint: tally }, warBanner: { aspect: 0.42, paint: banner },
};
