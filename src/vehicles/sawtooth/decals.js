// Sawtooth's hand-painted pictures: the shark's grin, his name, his number and the state of his windscreen.
import { CREAM, sticker, text, wearAway } from '../../render/skins/lettering.js';
import { DARK, PALE } from '../../render/skins/marks.js';

const GUM = '#5b3a66';
const THROAT = '#2b1a30';

function shape(c, points, color, edge = 0) {
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
  if (edge) {
    c.lineJoin = 'round';
    c.lineWidth = edge;
    c.strokeStyle = DARK;
    c.stroke();
  }
  c.fillStyle = color;
  c.fill();
}

// The mouth: where the lips sit at each step from the snout back to the corner of the grin.
const LIPS = [[0.05, 0.6, 0.63], [0.16, 0.54, 0.75], [0.3, 0.53, 0.86], [0.45, 0.55, 0.9], [0.6, 0.53, 0.86],
  [0.73, 0.45, 0.72], [0.82, 0.32, 0.4]];

/** The lip's height at `x`, both as shares of the picture. */
function lip(x, which) {
  const i = Math.max(1, LIPS.findIndex(([at]) => at >= x));
  const [a, b] = [LIPS[i - 1], LIPS[i]];
  return a[which] + ((b[which] - a[which]) * (x - a[0])) / (b[0] - a[0]);
}

function teeth(c, w, h, which, count, long) {
  for (let i = 0; i < count; i++) {
    const at = (k) => 0.1 + (0.66 * (i + k)) / count;
    const [a, b] = [at(0), at(1)];
    const tip = lip(at(0.62), which) + long * (0.75 + 0.25 * Math.sin(i * 2.4)) * (which === 1 ? 1 : -1);
    shape(c, [[a * w, lip(a, which) * h], [b * w, lip(b, which) * h], [at(0.62) * w, tip * h]], CREAM, 7);
  }
}

/** Nose to the left. */
function grin(c, rng, w, h) {
  // Pale belly under a wavy waterline.
  c.fillStyle = CREAM;
  c.beginPath();
  c.moveTo(0, h * 0.7);
  c.bezierCurveTo(w * 0.3, h * 0.98, w * 0.6, h * 1.02, w * 0.8, h * 0.72);
  c.lineTo(w, h * 0.7);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
  const upper = LIPS.map(([x, y]) => [x * w, y * h]);
  const lower = LIPS.map(([x, , y]) => [x * w, y * h]).reverse();
  shape(c, [...upper, ...lower], GUM, 26);
  const inset = (points, by) => points.map(([x, y]) => [w * 0.44 + (x - w * 0.44) * 0.95, y + by * h]);
  shape(c, [...inset(upper, 0.05), ...inset(lower, -0.05)], THROAT);
  teeth(c, w, h, 1, 9, 0.19);
  teeth(c, w, h, 2, 9, 0.17);
  // A small, furious eye under a heavy brow.
  c.fillStyle = DARK;
  c.beginPath();
  c.ellipse(w * 0.47, h * 0.27, w * 0.085, h * 0.115, -0.2, 0, 7);
  c.fill();
  c.fillStyle = CREAM;
  c.beginPath();
  c.ellipse(w * 0.47, h * 0.28, w * 0.064, h * 0.084, -0.2, 0, 7);
  c.fill();
  c.fillStyle = DARK;
  c.beginPath();
  c.arc(w * 0.448, h * 0.29, h * 0.042, 0, 7);
  c.fill();
  shape(c, [[w * 0.36, h * 0.3], [w * 0.56, h * 0.08], [w * 0.59, h * 0.15], [w * 0.38, h * 0.36]], DARK);
  // Gills and a nostril.
  c.strokeStyle = DARK;
  c.lineCap = 'round';
  c.lineWidth = 11;
  for (const x of [0.86, 0.91, 0.96]) {
    c.beginPath();
    c.moveTo(w * x, h * 0.2);
    c.quadraticCurveTo(w * (x - 0.035), h * 0.4, w * x, h * 0.6);
    c.stroke();
  }
  c.beginPath();
  c.arc(w * 0.17, h * 0.42, h * 0.028, 0, 7);
  c.fill();
  wearAway(c, rng, 40, 7);
}

function grinBack(c, rng, w, h) {
  c.translate(w, 0);
  c.scale(-1, 1);
  grin(c, rng, w, h);
}

/** A row of saw teeth along the lower edge, the trim every panel shares. */
function trim(c, rng, w, h) {
  const count = 9;
  c.fillStyle = DARK;
  c.fillRect(0, h * 0.72, w, h * 0.28);
  for (let i = 0; i < count; i++) {
    const x = (i / count) * w;
    shape(c, [[x, h * 0.74], [x + w / count, h * 0.74], [x + (w / count) * 0.9, h * 0.08]], DARK);
  }
  c.fillStyle = CREAM;
  c.fillRect(0, h * 0.84, w, h * 0.05);
  wearAway(c, rng, 34, 6);
}

function script(c, rng, w, h) {
  c.transform(1, 0, -0.18, 1, h * 0.09, 0);
  text(c, 'SAWTOOTH', w * 0.5, h * 0.5, h * 0.86, CREAM, { width: w * 0.88, edge: h * 0.13 });
  // Bites taken out along the bottom.
  c.globalCompositeOperation = 'destination-out';
  for (let x = 0.09; x < 0.95; x += 0.034) {
    shape(c, [[x * w, h], [(x + 0.03) * w, h], [(x + 0.024) * w, h * 0.76]], '#000');
  }
  c.globalCompositeOperation = 'source-over';
  wearAway(c, rng, 40, 7);
}

/** Glass that has met a forehead. */
function crack(c, rng, w, h) {
  c.fillStyle = '#c6d3d6';
  for (const [at, wide] of [[0.04, 0.1], [0.2, 0.03], [0.72, 0.14]]) {
    c.globalAlpha = 0.34;
    shape(c, [[(at + 0.12) * w, 0], [(at + 0.12 + wide) * w, 0], [(at + wide) * w, h], [at * w, h]], '#c6d3d6');
  }
  c.strokeStyle = PALE;
  c.lineJoin = 'round';
  const [x0, y0] = [w * 0.56, h * 0.44];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + rng.range(-0.14, 0.14);
    c.globalAlpha = 0.95;
    c.lineWidth = i % 3 ? 3 : 5.5;
    c.beginPath();
    c.moveTo(x0, y0);
    let turn = a;
    let [x, y] = [x0, y0];
    for (let k = 0; k < 5; k++) {
      turn = a + rng.range(-0.35, 0.35);
      x += Math.cos(turn) * rng.range(22, i % 2 ? 46 : 74);
      y += Math.sin(turn) * rng.range(18, 50);
      c.lineTo(x, y);
    }
    c.stroke();
  }
  for (const r of [26, 52, 88]) {
    c.globalAlpha = 0.6;
    c.lineWidth = 3;
    c.beginPath();
    for (let i = 0; i <= 13; i++) {
      const a = (i / 13) * Math.PI * 2;
      c.lineTo(x0 + Math.cos(a) * r * rng.range(0.85, 1.15), y0 + Math.sin(a) * r * rng.range(0.7, 1));
    }
    c.stroke();
  }
  c.globalAlpha = 1;
  shape(c, [[x0 - 14, y0 - 10], [x0 + 12, y0 - 14], [x0 + 16, y0 + 8], [x0 - 6, y0 + 14]], DARK);
}

function stickers(c, rng) {
  sticker(c, 22, 20, 300, 96, CREAM, DARK, 'MIND THE TEETH', -0.03);
  sticker(c, 350, 26, 140, 112, GUM, '#f0cf5a', 'BITE ME', 0.07);
  sticker(c, 30, 146, 176, 96, '#46606b', CREAM, 'CHOMP OIL', 0.03);
  sticker(c, 236, 160, 250, 84, DARK, CREAM, 'PASSENGER EATS FREE', -0.02);
  sticker(c, 26, 272, 262, 90, '#4f6b57', CREAM, 'FIN & BEAR IT', 0.02);
  sticker(c, 322, 270, 160, 92, CREAM, GUM, '3 WHEELS', -0.06);
  sticker(c, 34, 392, 206, 92, '#e2b13a', DARK, 'NOT A TOY', -0.03);
  sticker(c, 266, 390, 216, 90, CREAM, DARK, 'LOST FINGER? CALL', 0.03);
  wearAway(c, rng, 60);
}

/** Racing number on a saw blade, with a mouthful missing. */
function number(c, rng) {
  c.save();
  c.translate(256, 256);
  c.fillStyle = DARK;
  c.beginPath();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    c.lineTo(Math.cos(a) * 214, Math.sin(a) * 214);
    c.lineTo(Math.cos(a + 0.3) * 252, Math.sin(a + 0.3) * 252);
  }
  c.fill();
  c.fillStyle = CREAM;
  c.beginPath();
  c.arc(0, 0, 192, 0, 7);
  c.fill();
  c.restore();
  text(c, '3', 250, 274, 370, DARK, { width: 220 });
  c.fillStyle = CREAM;
  for (const [x, y, r] of [[344, 128, 34], [372, 170, 34], [388, 218, 32]]) {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  wearAway(c, rng, 60, 11);
}

export const DECALS = {
  sawtoothGrin: { aspect: 1.75, paint: grin }, sawtoothGrinBack: { aspect: 1.75, paint: grinBack },
  sawtoothTrim: { aspect: 5, paint: trim }, sawtoothScript: { aspect: 5, paint: script },
  sawtoothCrack: { aspect: 2, paint: crack }, sawtoothStickers: { aspect: 1, paint: stickers },
  sawtoothNumber: { aspect: 1, paint: number },
};
