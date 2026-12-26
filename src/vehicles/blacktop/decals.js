// Blacktop's sign-writing: his mark (a road going away from you), his name, and a number plate with manners.
import { CREAM, text, wearAway } from '../../render/skins/lettering.js';
import { DARK } from '../../render/skins/marks.js';

const BRONZE = '#c98a4a';
const CRIMSON = '#b01f30';

const shape = (c, color, points) => {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.fill();
};

/** The road, `s` across, inside a disc: two verges closing on a horizon, and the dashes down the middle. */
function road(c, x, y, s, disc, tar, paint) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = disc;
  c.beginPath();
  c.arc(0, 0, 0.5, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(0, 0, 0.44, 0, Math.PI * 2);
  c.clip();
  shape(c, tar, [[-0.42, 0.5], [-0.06, -0.2], [0.06, -0.2], [0.42, 0.5]]);
  for (const [near, far, wide] of [[0.44, 0.24, 0.05], [0.16, 0.04, 0.03], [-0.02, -0.09, 0.018]]) {
    shape(c, paint, [[-wide, near], [-wide * 0.72, far], [wide * 0.72, far], [wide, near]]);
  }
  c.restore();
}

function mark(c, rng, w, h) {
  road(c, w * 0.5, h * 0.5, h * 0.94, CREAM, DARK, CREAM);
  wearAway(c, rng, 26, 6);
}

/** On the roof and later on his back: large, dark, and with a red sun going down at the end of it. */
function crest(c, rng, w, h) {
  c.fillStyle = CRIMSON;
  c.beginPath();
  c.arc(w * 0.5, h * 0.33, h * 0.21, 0, Math.PI * 2);
  c.fill();
  shape(c, DARK, [[w * 0.12, h * 0.94], [w * 0.445, h * 0.33], [w * 0.555, h * 0.33], [w * 0.88, h * 0.94]]);
  for (const [near, far, wide] of [[0.92, 0.74, 0.034], [0.67, 0.55, 0.022], [0.5, 0.42, 0.013]]) {
    shape(c, CREAM, [[w * (0.5 - wide), h * near], [w * (0.5 - wide * 0.72), h * far],
      [w * (0.5 + wide * 0.72), h * far], [w * (0.5 + wide), h * near]]);
  }
  wearAway(c, rng, 40, 8);
}

function name(c, rng, w, h) {
  text(c, 'BLACKTOP', w * 0.5, h * 0.54, h * 0.7, BRONZE, { width: w * 0.8 });
  wearAway(c, rng, 20, 5);
}

function plate(c, rng, w, h) {
  text(c, 'AFTER U', w * 0.5, h * 0.54, h * 0.78, DARK, { width: w * 0.86 });
  c.fillStyle = CRIMSON;
  c.fillRect(w * 0.05, h * 0.05, w * 0.9, h * 0.05);
  wearAway(c, rng, 20, 5);
}

export const DECALS = {
  blackMark: { aspect: 1, paint: mark }, blackCrest: { aspect: 1, paint: crest },
  blackName: { aspect: 6.2, paint: name }, blackPlate: { aspect: 3, paint: plate },
};
