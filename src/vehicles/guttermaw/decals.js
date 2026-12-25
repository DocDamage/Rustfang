// City sign-writing and rubbish: the pictures only Guttermaw wears.
import { CREAM, sticker, text, wearAway } from '../../render/skins/lettering.js';
import { DARK, rivet } from '../../render/skins/marks.js';

const LIME = '#a8e61d';
const AMBER = '#e2b13a';

/** Municipal lettering for the tank, with filth running out of it. */
function filth(c, rng, w, h) {
  c.fillStyle = CREAM;
  c.fillRect(0, h * 0.06, w, h * 0.035);
  c.fillRect(0, h * 0.9, w, h * 0.035);
  text(c, 'DEPT. OF', w * 0.3, h * 0.27, h * 0.27, CREAM, { width: w * 0.46, edge: h * 0.05 });
  text(c, 'CITY OF RUST', w * 0.77, h * 0.27, h * 0.13, CREAM, { width: w * 0.36, edge: h * 0.03 });
  for (let i = 0; i < 16; i++) {
    const x = rng.range(w * 0.05, w * 0.95);
    c.fillStyle = DARK;
    c.fillRect(x, h * 0.72, rng.range(4, 11), rng.range(h * 0.06, h * 0.26));
  }
  // Stretched wide like road lettering, so it can be read from across the street.
  c.save();
  c.scale(1.75, 1);
  text(c, 'FILTH', (w * 0.5) / 1.75, h * 0.63, h * 0.6, CREAM, { width: (w * 0.92) / 1.75, edge: h * 0.06 });
  c.restore();
  wearAway(c, rng, 70, 11);
}

function sucking(c, rng, w, h) {
  c.fillStyle = DARK;
  c.fillRect(0, 0, w, h);
  c.fillStyle = CREAM;
  c.fillRect(9, 9, w - 18, h - 18);
  text(c, "HOW'S MY", w / 2, h * 0.24, h * 0.27, DARK, { width: w * 0.84 });
  text(c, 'SUCKING?', w / 2, h * 0.53, h * 0.36, DARK, { width: w * 0.88 });
  c.fillStyle = DARK;
  c.fillRect(9, h * 0.72, w - 18, h * 0.25);
  text(c, 'DIAL 0-SLURP', w / 2, h * 0.84, h * 0.18, LIME, { width: w * 0.8 });
  wearAway(c, rng, 46, 8);
}

/** A road sign he ate, with a bite out of the corner. */
function giveUp(c, rng, w, h) {
  c.fillStyle = DARK;
  c.fillRect(0, 0, w, h);
  c.fillStyle = AMBER;
  c.fillRect(16, 16, w - 32, h - 32);
  c.fillStyle = DARK;
  for (const [x, y, wide, high] of [[34, 34, w - 68, 9], [34, h - 43, w - 68, 9], [34, 34, 9, h - 68],
    [w - 43, 34, 9, h - 68]]) c.fillRect(x, y, wide, high);
  text(c, 'GIVE', w / 2, h * 0.35, h * 0.36, DARK, { width: w * 0.7 });
  text(c, 'UP', w / 2, h * 0.68, h * 0.36, DARK, { width: w * 0.6 });
  for (const [x, y] of [[w * 0.5, 62], [w * 0.5, h - 62]]) rivet(c, x, y, 9);
  wearAway(c, rng, 60, 12);
}

/** What the portholes show: a slurry of tins, bones, bottles and one unlucky sock. */
function rubbish(c, rng, w, h) {
  c.fillStyle = '#3c4a34';
  c.fillRect(0, 0, w, h);
  const lump = (x, y, rx, ry, turn, color) => {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    for (const [grow, paint] of [[8, DARK], [0, color]]) {
      c.fillStyle = paint;
      c.beginPath();
      c.ellipse(0, 0, rx + grow, ry + grow, 0, 0, 7);
      c.fill();
    }
    c.restore();
  };
  const colors = ['#5b4a66', '#8b8d74', '#b9a66a', '#6c9a17', '#4c5a50', '#cfc6a6', '#7a6a4c'];
  for (let i = 0; i < 40; i++) {
    lump(rng.range(0, w), rng.range(h * 0.2, h), rng.range(24, 64), rng.range(16, 44), rng.range(0, 3),
      colors[i % colors.length]);
  }
  // A bone, a tin with a face on it and a pair of eyes that should not be there.
  c.lineCap = 'round';
  for (const [wide, color] of [[46, DARK], [30, CREAM]]) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(w * 0.2, h * 0.68);
    c.lineTo(w * 0.62, h * 0.82);
    c.stroke();
  }
  for (const [x, y] of [[0.18, 0.64], [0.16, 0.73], [0.65, 0.78], [0.63, 0.88]]) lump(w * x, h * y, 20, 20, 0, CREAM);
  lump(w * 0.36, h * 0.38, 58, 66, 0, '#cfc6a6');
  c.fillStyle = DARK;
  for (const x of [0.32, 0.4]) c.fillRect(w * x - 7, h * 0.34, 14, 24);
  for (const x of [0.66, 0.79]) {
    lump(w * x, h * 0.44, 26, 32, 0, '#fff27a');
    c.fillStyle = DARK;
    c.fillRect(w * x - 5, h * 0.4, 11, 40);
  }
  // Slime line.
  c.fillStyle = LIME;
  c.globalAlpha = 0.55;
  c.fillRect(0, h * 0.2, w, 12);
  c.globalAlpha = 1;
}

/** The city crest: a rat, a broom and a motto nobody voted for. */
function seal(c, rng) {
  for (const [r, color] of [[250, DARK], [236, CREAM], [226, DARK], [168, CREAM], [158, '#74806b']]) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(256, 256, r, 0, 7);
    c.fill();
  }
  const words = 'WE SUCK SO YOU DO NOT  *  ';
  [...words].forEach((letter, i) => {
    c.save();
    c.translate(256, 256);
    c.rotate((i / words.length) * Math.PI * 2 - 1.5);
    text(c, letter, 0, -196, 50, CREAM);
    c.restore();
  });
  c.strokeStyle = CREAM;
  c.lineWidth = 13;
  c.beginPath();
  c.moveTo(150, 340);
  c.lineTo(352, 172);
  c.stroke();
  c.lineWidth = 9;
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.moveTo(168, 325);
    c.lineTo(120 + i * 16, 350 + i * 9);
    c.stroke();
  }
  c.fillStyle = DARK;
  c.beginPath();
  c.ellipse(262, 262, 74, 46, 0.1, 0, 7);
  c.ellipse(334, 240, 38, 26, 0.4, 0, 7);
  c.ellipse(312, 212, 17, 17, 0, 0, 7);
  c.fill();
  c.strokeStyle = DARK;
  c.lineWidth = 11;
  c.beginPath();
  c.moveTo(196, 270);
  c.bezierCurveTo(140, 290, 150, 210, 118, 224);
  c.stroke();
  c.fillStyle = LIME;
  c.fillRect(338, 230, 11, 11);
  wearAway(c, rng, 60, 11);
}

function safety(c, rng, w, h) {
  c.fillStyle = DARK;
  c.fillRect(0, 0, w, h);
  c.fillStyle = CREAM;
  c.fillRect(10, 10, w - 20, h - 20);
  c.fillStyle = '#46606b';
  c.fillRect(10, 10, w - 20, h * 0.27);
  text(c, 'SAFETY FIRST*', w / 2, h * 0.17, h * 0.18, CREAM, { width: w * 0.86 });
  c.fillStyle = DARK;
  c.fillRect(w * 0.07, h * 0.36, w * 0.27, h * 0.44);
  text(c, '0', w * 0.205, h * 0.6, h * 0.42, LIME);
  text(c, 'DAYS SINCE', w * 0.66, h * 0.47, h * 0.17, DARK, { width: w * 0.52 });
  text(c, 'LAST ACCIDENT', w * 0.66, h * 0.68, h * 0.17, DARK, { width: w * 0.54 });
  text(c, '*AFTER LUNCH', w * 0.5, h * 0.89, h * 0.1, DARK, { width: w * 0.5 });
  sticker(c, w * 0.76, h * 0.8, w * 0.2, h * 0.13, AMBER, DARK, 'BURP', -0.12);
  wearAway(c, rng, 50, 8);
}

export const DECALS = {
  guttermawFilth: { aspect: 2.5, paint: filth }, guttermawSucking: { aspect: 1.9, paint: sucking },
  guttermawGiveUp: { aspect: 1, paint: giveUp }, guttermawRubbish: { aspect: 1, paint: rubbish },
  guttermawSeal: { aspect: 1, paint: seal }, guttermawSafety: { aspect: 1.7, paint: safety },
};
