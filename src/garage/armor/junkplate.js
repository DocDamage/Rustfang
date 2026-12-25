// Whatever was nearest, tied on with whatever was next to that.
import { box, lathe, orbit, plate, ring, rod, row, tube } from '../../parts/pieces.js';
import { plates } from './plates.js';

const octagon = (r) => Array.from({ length: 8 }, (_, i) => {
  const a = Math.PI / 8 + (i * Math.PI) / 4;
  return [Math.cos(a) * r, Math.sin(a) * r];
});

const JUNK = [
  // A stop sign that did not.
  (w, h) => { const r = Math.min(w, h) * 0.52; return [
    plate('kGlove', octagon(r), [0.02, 0.004, 'z'], [0, 0, 0.02]),
      plate('kRed', octagon(r * 0.92), [0.02, 0.003, 'z'], [0, 0, 0.026]),
    box('kGlove', [r * 1.2, r * 0.3, 0.006], [0, 0, 0.038], { cut: 0 }),
      row(4, [r * 0.3, 0, 0], box('kRed', [r * 0.07, r * 0.2, 0.004],
      [0, 0, 0.042], { cut: 0 })),
    rod('steel', [0.016, 0.016, 0.02, 'z', 6], [0, r * 0.7, 0.04]),
      rod('steel', [0.016, 0.016, 0.02, 'z', 6], [0, -r * 0.7, 0.04])]; },
  // Corrugated roofing.
  (w, h) => [row(Math.max(4, Math.round(w / 0.07)), [0.068, 0, 0],
    rod('kTin', [0.036, 0.036, h * 0.96, 'y', 8], [0, 0, 0.005])),
    box('kRust', [w * 0.34, h * 0.4, 0.02], [w * 0.2, -h * 0.2, 0.045], { turn: [0, 0, 0.1] }),
    row(3, [w * 0.35, 0, 0], rod('steel', [0.014, 0.014, 0.02, 'z', 6], [0, h * 0.38, 0.044]))],
  // An oven door.
  (w, h) => [box('kGlove', [w * 0.86, h * 0.92, 0.05], [0, 0, 0.01], { cut: 0.02 }),
    box('seam', [w * 0.58, h * 0.46, 0.012],
    [0, -h * 0.06, 0.036]), row(5, [0, h * 0.09, 0], box('steel', [w * 0.56, 0.01, 0.01], [0, -h * 0.06, 0.044],
      { cut: 0 })),
  rod('chrome', [0.014, 0.014, w * 0.6, 'x', 10], [0, h * 0.33, 0.085]),
    row(2, [w * 0.52, 0, 0], box('chrome', [0.02, 0.02, 0.06],
    [0, h * 0.33, 0.06]))],
  // A dustbin lid.
  (w, h) => { const r = Math.min(w, h) * 0.5; return [lathe('kTin',
    [[0, 0.07], [r * 0.5, 0.06], [r * 0.9, 0.025], [r, 0.03],
    [r, -0.005], [0, -0.005]], 'z', [0, 0, 0], { sides: 22 }), ring('kTin', [r * 0.55, 0.01, 'z', 22], [0, 0, 0.06]),
  tube('steel', [[-0.08, 0, 0.065], [-0.06, 0, 0.12], [0.06, 0, 0.12], [0.08, 0, 0.065]], 0.012)]; },
  // Three planks and a horseshoe.
  (w, h) => [row(3, [0, h * 0.31, 0], box('kWood', [w * 0.97, h * 0.27, 0.04], [0, 0, 0.01])),
    box('kWood', [0.1, h * 0.95, 0.03], [-w * 0.3, 0, 0.045], { turn: [0, 0, 0.3] }),
    tube('iron', [[0.07, 0.07, 0.04], [0.075, -0.02, 0.04], [0, -0.09, 0.04], [-0.075, -0.02, 0.04],
      [-0.07, 0.07, 0.04]], 0.015),
    row(3, [w * 0.34, 0, 0], rod('steel', [0.013, 0.013, 0.012, 'z', 6], [0, h * 0.31, 0.036]))],
  // A hub cap in the middle of a baking tray.
  (w, h) => [box('kTin', [w * 0.92, h * 0.9, 0.025], [0, 0, 0]),
    box('dark', [w * 0.78, h * 0.72, 0.012], [0, 0, 0.012]),
    lathe('chrome', [[0, 0.05], [0.05, 0.045], [0.07, 0.02], [0.12, 0.03], [0.14, 0], [0, 0]], 'z', [0, 0, 0.02],
      { sides: 20 }),
    orbit(6, 'z', rod('seam', [0.012, 0.012, 0.01, 'z', 8], [0, 0.095, 0.045]))],
];

/** Two turns of rope over everything, because the bolts ran out. */
const rope = (w, h, i) => [-0.24, 0.27].map((x) => tube('kRope',
  [[w * x, -h * 0.5, -0.03], [w * (x + 0.03), -h * 0.36, 0.085],
  [w * (x - 0.02 * (i % 2)), h * 0.36, 0.085], [w * x, h * 0.5, -0.03]], 0.011));

export default (mounts) => plates(mounts, (w, h, i) => [JUNK[i % JUNK.length](w, h), rope(w, h, i)]);
