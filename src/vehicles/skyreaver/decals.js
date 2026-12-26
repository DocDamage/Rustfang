// Skyreaver's sign-writing: his name, his number, his crest, and a word for those looking up.
import { CREAM, text, wearAway } from '../../render/skins/lettering.js';
import { DARK } from '../../render/skins/marks.js';

const SKY = '#5cc8ff';
const RED = '#e2352c';
const NAVY = '#22357a';

function name(c, rng, w, h) {
  c.fillStyle = NAVY;
  c.fillRect(0, h * 0.1, w, h * 0.8);
  c.fillStyle = RED;
  c.fillRect(0, h * 0.84, w, h * 0.06);
  text(c, 'SKYREAVER', w * 0.5, h * 0.47, h * 0.5, CREAM, { width: w * 0.88 });
  wearAway(c, rng, 26, 6);
}

/** Three feathers round a sun: his family crest. He drew it himself. */
function mon(c, rng, w, h) {
  c.save();
  c.translate(w / 2, h / 2);
  c.scale(w, w);
  c.fillStyle = NAVY;
  c.beginPath();
  c.arc(0, 0, 0.47, 0, 7);
  c.fill();
  for (let i = 0; i < 3; i++) {
    c.rotate((Math.PI * 2) / 3);
    c.fillStyle = CREAM;
    c.beginPath();
    c.moveTo(0.03, -0.12);
    c.quadraticCurveTo(0.26, -0.2, 0.2, -0.4);
    c.quadraticCurveTo(-0.02, -0.38, -0.05, -0.13);
    c.fill();
  }
  c.fillStyle = RED;
  c.beginPath();
  c.arc(0, 0, 0.1, 0, 7);
  c.fill();
  c.restore();
  wearAway(c, rng, 18, 5);
}

function motto(c, rng, w, h) {
  text(c, 'LOOK UP', w * 0.5, h * 0.34, h * 0.46, SKY, { width: w * 0.8, edge: h * 0.05 });
  text(c, 'TOO LATE', w * 0.5, h * 0.76, h * 0.24, DARK, { width: w * 0.7 });
  wearAway(c, rng, 26, 6);
}

export const DECALS = {
  skyName: { aspect: 1.76, paint: name }, skyMon: { aspect: 1, paint: mon }, skyMotto: { aspect: 2, paint: motto },
};
