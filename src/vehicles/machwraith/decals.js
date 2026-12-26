// Machwraith's sign-writing: numbers, mostly, and what they used to be.
import { CREAM, text, wearAway } from '../../render/skins/lettering.js';
import { DARK } from '../../render/skins/marks.js';

const ORANGE = '#c64f16';
const TEAL = '#12e6b8';

/** Leaning back from its own speed. */
function swept(c, h, by = 0.3) {
  c.transform(1, 0, -by, 1, h * by * 0.5, 0);
}

function name(c, rng, w, h) {
  swept(c, h);
  text(c, 'MACHWRAITH', w * 0.5, h * 0.54, h * 0.86, DARK, { width: w * 0.88 });
  c.fillStyle = ORANGE;
  for (const [y, long] of [[0.24, 0.34], [0.5, 0.52], [0.76, 0.22]]) c.fillRect(-w * 0.05, h * y, w * long, h * 0.055);
  wearAway(c, rng, 34, 7);
}

/** The record, and the ones before it. */
function record(c, rng, w, h) {
  const old = ['311', '334', '358'];
  old.forEach((was, i) => {
    const y = h * (0.14 + i * 0.18);
    text(c, was, w * 0.5, y, h * 0.17, CREAM, { width: w * 0.5 });
    c.fillStyle = ORANGE;
    c.fillRect(w * 0.24, y - h * 0.015, w * 0.52, h * 0.03);
  });
  text(c, '402', w * 0.5, h * 0.78, h * 0.36, TEAL, { width: w * 0.84 });
  wearAway(c, rng, 24, 6);
}

function intake(c, rng, w, h) {
  c.fillStyle = ORANGE;
  c.beginPath();
  c.moveTo(w * 0.02, h * 0.5);
  c.lineTo(w * 0.16, h * 0.1);
  c.lineTo(w * 0.16, h * 0.9);
  c.fill();
  text(c, 'MIND YOUR SLEEVES', w * 0.58, h * 0.52, h * 0.6, ORANGE, { width: w * 0.74 });
  wearAway(c, rng, 24, 5);
}

function seat(c, rng, w, h) {
  text(c, 'HOLD ON', w * 0.5, h * 0.36, h * 0.42, CREAM, { width: w * 0.86 });
  text(c, 'OR DO NOT', w * 0.5, h * 0.76, h * 0.26, ORANGE, { width: w * 0.7 });
  wearAway(c, rng, 24, 6);
}

function stripes(c, rng, w, h) {
  const many = 9;
  for (let i = 0; i < many; i++) {
    c.fillStyle = i % 2 ? ORANGE : DARK;
    c.globalAlpha = 1 - (i / many) * 0.75;
    c.beginPath();
    const x = (w * i) / many;
    const wide = (w / many) * (0.78 - i * 0.05);
    c.moveTo(x + h * 0.4, 0);
    c.lineTo(x + h * 0.4 + wide, 0);
    c.lineTo(x + wide, h);
    c.lineTo(x, h);
    c.fill();
  }
  c.globalAlpha = 1;
  wearAway(c, rng, 26, 7);
}

/** Every dial he owns is past the end. */
function dials(c, rng, w, h) {
  for (const [k, size] of [[0.2, 0.32], [0.5, 0.44], [0.8, 0.32]]) {
    const [x, y, r] = [w * k, h * 0.52, h * size];
    c.fillStyle = DARK;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
    c.strokeStyle = CREAM;
    c.lineWidth = h * 0.03;
    for (let i = 0; i < 9; i++) {
      const a = 2.4 + i * 0.42;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7);
      c.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9);
      c.stroke();
    }
    c.strokeStyle = ORANGE;
    c.lineWidth = h * 0.06;
    c.beginPath();
    c.arc(x, y, r * 0.8, 5.2, 6.6);
    c.stroke();
    c.strokeStyle = TEAL;
    c.lineWidth = h * 0.045;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(6.9) * r * 0.86, y + Math.sin(6.9) * r * 0.86);
    c.stroke();
  }
}

/** A swallow made of five strokes, going left. */
function swallow(c, rng, w, h) {
  c.fillStyle = DARK;
  const stroke = (points) => {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(w * x, h * y) : c.moveTo(w * x, h * y)));
    c.fill();
  };
  stroke([[0.06, 0.46], [0.4, 0.4], [0.62, 0.52], [0.34, 0.58]]);
  stroke([[0.32, 0.44], [0.7, 0.04], [0.52, 0.5]]);
  stroke([[0.3, 0.54], [0.56, 0.96], [0.5, 0.52]]);
  stroke([[0.54, 0.48], [0.98, 0.32], [0.6, 0.56]]);
  stroke([[0.54, 0.52], [0.96, 0.72], [0.56, 0.58]]);
  c.fillStyle = ORANGE;
  c.beginPath();
  c.arc(w * 0.17, h * 0.485, h * 0.035, 0, 7);
  c.fill();
  wearAway(c, rng, 18, 5);
}

export const DECALS = {
  machName: { aspect: 4.6, paint: name }, machRecord: { aspect: 0.8, paint: record },
  machIntake: { aspect: 5, paint: intake }, machSeat: { aspect: 2, paint: seat },
  machStripes: { aspect: 3.2, paint: stripes }, machDials: { aspect: 2.9, paint: dials },
  machSwallow: { aspect: 1.5, paint: swallow },
};
