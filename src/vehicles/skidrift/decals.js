// Skidrift's own sign-writing. Most of it is about you.
import { CREAM, text, wearAway } from '../../render/skins/lettering.js';
import { DARK } from '../../render/skins/marks.js';

const LEMON = '#ffe11a';
const RED = '#de2230';

/** Leaning so far forward that it is nearly off the panel. */
function leaning(c, h, by = 0.28) {
  c.transform(1, 0, -by, 1, h * by * 0.5, 0);
}

function name(c, rng, w, h) {
  leaning(c, h);
  text(c, 'SKIDRIFT', w * 0.5, h * 0.52, h * 0.9, LEMON, { width: w * 0.86, edge: h * 0.1 });
  c.fillStyle = DARK; // speed lines cut through it
  for (const y of [0.34, 0.6]) c.fillRect(0, h * y, w * rng.range(0.4, 0.6), h * 0.05);
  wearAway(c, rng, 34, 7);
}

function checks(c, rng, w, h) {
  const size = h / 3;
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < w / size; i++) {
      c.fillStyle = (row + i) % 2 ? CREAM : DARK;
      c.globalAlpha = Math.max(0, 1 - i / (w / size));
      c.fillRect(i * size, row * size, size, size);
    }
  }
  c.globalAlpha = 1;
  wearAway(c, rng, 30, 7);
}

function loud(c, rng, w, h) {
  leaning(c, h);
  text(c, 'WHAT?', w * 0.5, h * 0.52, h * 0.84, CREAM, { width: w * 0.8 });
  wearAway(c, rng, 26, 6);
}

/** Number nought, in a circle that did not quite meet. */
function zero(c, rng, w, h) {
  c.fillStyle = DARK;
  c.beginPath();
  c.arc(w / 2, h / 2, h * 0.43, 0, 7);
  c.fill();
  c.save();
  c.translate(w / 2, h / 2);
  leaning(c, 0, 0.18);
  c.strokeStyle = LEMON;
  c.lineWidth = h * 0.12;
  c.beginPath();
  c.ellipse(0, 0, h * 0.17, h * 0.26, 0, 0, 7);
  c.stroke();
  c.fillStyle = RED;
  c.fillRect(-w * 0.44, -h * 0.03, w * 0.88, h * 0.06);
  c.restore();
  wearAway(c, rng, 40, 8);
}

function plate(c, rng, w, h) {
  text(c, '2 SLOW', w * 0.5, h * 0.56, h * 0.66, RED, { width: w * 0.82 });
  text(c, 'EAT MY DUST', w * 0.5, h * 0.13, h * 0.15, DARK, { width: w * 0.6 });
  wearAway(c, rng, 40, 8);
}

function seat(c, rng, w, h) {
  text(c, 'NO PASSENGERS', w * 0.5, h * 0.3, h * 0.3, CREAM, { width: w * 0.86 });
  text(c, 'NO BRAKES', w * 0.5, h * 0.7, h * 0.36, LEMON, { width: w * 0.86 });
  wearAway(c, rng, 26, 6);
}

/** All on one side, like everything he says. */
function grin(c, rng, w, h) {
  c.fillStyle = CREAM;
  c.beginPath();
  c.moveTo(w * 0.1, h * 0.52);
  c.quadraticCurveTo(w * 0.45, h * 0.72, w * 0.93, h * 0.1);
  c.quadraticCurveTo(w * 0.84, h * 0.92, w * 0.5, h * 0.92);
  c.quadraticCurveTo(w * 0.24, h * 0.9, w * 0.1, h * 0.52);
  c.fill();
  c.strokeStyle = DARK;
  c.lineWidth = h * 0.045;
  for (const [x, top] of [[0.28, 0.56], [0.42, 0.58], [0.56, 0.52], [0.7, 0.4], [0.82, 0.24]]) {
    c.beginPath();
    c.moveTo(w * x, h * top);
    c.lineTo(w * (x - 0.03), h * 0.95);
    c.stroke();
  }
  wearAway(c, rng, 12, 5);
}

/** The needle has been against the stop so long that it has worn a groove. */
function tach(c, rng, w, h) {
  const [x, y, r] = [w / 2, h / 2, h * 0.42];
  c.lineWidth = h * 0.09;
  c.strokeStyle = RED;
  c.beginPath();
  c.arc(x, y, r, -0.6, 0.9);
  c.stroke();
  c.lineWidth = h * 0.02;
  c.strokeStyle = DARK;
  for (let i = 0; i < 12; i++) {
    const a = 2.2 + i * 0.4;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8);
    c.lineTo(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05);
    c.stroke();
  }
  c.lineWidth = h * 0.045;
  c.beginPath();
  c.moveTo(x - Math.cos(0.8) * r * 0.25, y - Math.sin(0.8) * r * 0.25);
  c.lineTo(x + Math.cos(0.8) * r * 0.95, y + Math.sin(0.8) * r * 0.95);
  c.stroke();
}

export const DECALS = {
  skidName: { aspect: 3.4, paint: name }, skidChecks: { aspect: 4.6, paint: checks },
  skidLoud: { aspect: 3.4, paint: loud }, skidZero: { aspect: 1.2, paint: zero },
  skidPlate: { aspect: 2.35, paint: plate }, skidSeat: { aspect: 2.2, paint: seat },
  skidGrin: { aspect: 2.4, paint: grin }, skidTach: { aspect: 1, paint: tach },
};
