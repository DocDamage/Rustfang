// Tombhaul's own sign-writing: name, motto, door, a skull of his own and three headstones.
import { CREAM, text, wearAway } from '../../render/skins/lettering.js';
import { DARK } from '../../render/skins/marks.js';

const ORANGE = '#ff7418';
const PURPLE = '#8a3ff0';
const CUT = '#3b3a38';

/** A squared-off skull with a cracked crown, `s` across. */
function skull(c, x, y, s, color) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = color;
  c.beginPath();
  [[-0.5, -0.1], [-0.42, -0.4], [-0.2, -0.52], [0.2, -0.52], [0.42, -0.4], [0.5, -0.1], [0.4, 0.12], [0.27, 0.16],
    [0.25, 0.44], [-0.25, 0.44], [-0.27, 0.16], [-0.4, 0.12]].forEach(([a, b], i) =>
      (i ? c.lineTo(a, b) : c.moveTo(a, b)));
  c.fill();
  c.fillStyle = DARK;
  for (const side of [-1, 1]) {
    c.beginPath();
    [[0.07, -0.02], [0.14, -0.2], [0.36, -0.24], [0.36, 0], [0.2, 0.06]].forEach(([a, b], i) => (
      i ? c.lineTo(a * side, b) : c.moveTo(a * side, b)));
    c.fill();
  }
  c.beginPath();
  [[0, 0.02], [0.07, 0.15], [-0.07, 0.15]].forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
  c.fill();
  for (const tooth of [-0.15, -0.05, 0.05, 0.15]) c.fillRect(tooth - 0.012, 0.21, 0.024, 0.23);
  c.restore();
}

function flames(c, w, h, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, h);
  c.lineTo(0, h * 0.2);
  for (let i = 0; i < 5; i++) {
    const x = (w * i) / 5;
    c.quadraticCurveTo(x + w * 0.06, h * 0.95, x + w * 0.1, h * 0.8);
    c.quadraticCurveTo(x + w * 0.12, h * 0.6, x + w * 0.27, h * (0.42 + i * 0.09));
    c.quadraticCurveTo(x + w * 0.17, h * 0.86, x + w * 0.2, h * 0.9);
  }
  c.lineTo(w, h);
  c.fill();
}

function name(c, rng, w, h) {
  flames(c, w, h, PURPLE);
  text(c, 'TOMBHAUL', w * 0.5, h * 0.48, h * 0.72, ORANGE, { width: w * 0.86, edge: h * 0.1 });
  wearAway(c, rng, 44, 9);
}

function motto(c, rng, w, h) {
  text(c, 'IF YOU CAN READ THIS', w * 0.5, h * 0.3, h * 0.26, CREAM, { width: w * 0.88 });
  text(c, 'LIE DOWN', w * 0.5, h * 0.66, h * 0.46, ORANGE, { width: w * 0.7, edge: h * 0.06 });
  wearAway(c, rng, 40, 8);
}

function door(c, rng, w, h) {
  skull(c, w * 0.5, h * 0.4, h * 0.62, CREAM);
  text(c, 'WE DIG YOU', w * 0.5, h * 0.84, h * 0.2, ORANGE, { width: w * 0.8, edge: h * 0.04 });
  wearAway(c, rng, 46, 8);
}

function emblem(c, rng, w, h) {
  skull(c, w * 0.5, h * 0.52, h * 0.86, CREAM);
  wearAway(c, rng, 40, 9);
}

/** Letters chiselled into stone: a pale lower edge under a dark cut. */
const epitaph = (...lines) => (c, rng, w, h) => {
  lines.forEach(([words, y, size]) => {
    text(c, words, w * 0.5 + 4, h * y + 5, h * size, '#c9c6ba', { width: w * 0.86 });
    text(c, words, w * 0.5, h * y, h * size, CUT, { width: w * 0.86 });
  });
  wearAway(c, rng, 30, 7);
};

export const DECALS = {
  tombName: { aspect: 4.1, paint: name }, tombMotto: { aspect: 3.1, paint: motto },
    tombDoor: { aspect: 2, paint: door },
  tombSkull: { aspect: 1.15, paint: emblem },
  tombRip: { aspect: 1, paint: epitaph(['R.I.P.', 0.26, 0.34], ['YOUR NAME', 0.6, 0.19], ['HERE', 0.82, 0.18]) },
  tombOops: { aspect: 1, paint: epitaph(['HERE LIES', 0.24, 0.18], ['A GUY WHO', 0.48, 0.17], ['HONKED', 0.76, 0.28]) },
  tombNext: { aspect: 1, paint: epitaph(['BACK', 0.3, 0.32], ['IN FIVE', 0.62, 0.22], ['MINUTES', 0.84, 0.17]) },
};
