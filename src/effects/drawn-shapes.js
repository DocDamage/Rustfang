// Smoke and fire, drawn with a brush: four puffs, four older ones that are breaking up, and four licks of flame that
// take turns, so everything that burns is redrawn a dozen times a second.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { createRng } from '../core/rng.js';

const CELL = 256;
const INK = '#17131c';
export const SHEET = { across: 4, down: 3, puff: 0, wisp: 4, flame: 8, each: 4 };

function trace(c, balls, grow = 0) {
  c.beginPath();
  for (const [x, y, r] of balls) {
    c.moveTo(x + r + grow, y);
    c.arc(x, y, Math.max(1, r + grow), 0, Math.PI * 2);
  }
}

/** Paper white, a grey underside with strokes along its edge, and curls where one ball meets the next. */
function paintBalls(c, balls, rng, thick) {
  trace(c, balls, thick);
  c.fillStyle = INK;
  c.fill();
  c.save();
  trace(c, balls);
  c.fillStyle = '#ffffff';
  c.fill();
  c.clip();
  c.fillStyle = '#b4aebf';
  c.fillRect(-CELL, -CELL, CELL * 2, CELL * 2);
  c.fillStyle = '#ffffff';
  trace(c, balls.map(([x, y, r]) => [x - r * 0.24, y - r * 0.34, r * 0.94]));
  c.fill();
  c.strokeStyle = INK;
  c.lineCap = 'round';
  for (const [x, y, r] of balls) {
    for (let i = 0; i < 6; i++) {
      const a = rng.range(0.1, 1.5);
      const out = r * rng.range(0.62, 0.98);
      c.lineWidth = rng.range(1.6, 3.4);
      c.beginPath();
      c.moveTo(x + Math.cos(a) * out, y + Math.sin(a) * out);
      c.lineTo(x + Math.cos(a) * out - r * 0.2, y + Math.sin(a) * out + r * 0.2);
      c.stroke();
    }
    c.lineWidth = 4;
    c.beginPath();
    c.arc(x, y, r * 0.72, rng.range(3.4, 3.9), rng.range(4.9, 5.7));
    c.stroke();
  }
  c.restore();
}

function puff(c, rng) {
  const balls = [[0, 6, 62]];
  const count = 7;
  const turn = rng.range(0, 6);
  for (let i = 0; i < count; i++) {
    const a = turn + (i / count) * Math.PI * 2;
    const r = rng.range(28, 44);
    balls.push([Math.cos(a) * (108 - r), Math.sin(a) * (102 - r), r]);
  }
  paintBalls(c, balls, rng, 7);
}

function wisp(c, rng) {
  const balls = [];
  const turn = rng.range(0, 6);
  for (let i = 0; i < 6; i++) {
    const a = turn + i * 1.12;
    const r = rng.range(12, 34) * (1 - i * 0.07);
    balls.push([Math.cos(a) * rng.range(40, 78), Math.sin(a) * rng.range(36, 74), r]);
  }
  paintBalls(c, balls, rng, 6);
}

/** One lick: wide at the foot, with a main tip and a smaller one beside it. */
function traceFlame(c, bend, side, size) {
  const at = (x, y) => [x * size, 104 - (104 - y) * size];
  const curve = (a, b, d) => c.bezierCurveTo(...at(...a), ...at(...b), ...at(...d));
  c.beginPath();
  c.moveTo(...at(0, 104));
  curve([-66, 104], [-84, 46], [-52, 0]);
  curve([-44, -18], [-64 * side, -40], [-46 * side - 14, -62]);
  curve([-14, -48], [-20, -22], [-8, -14]);
  curve([10, -44], [2 + bend, -84], [bend, -116]);
  curve([34 + bend * 0.4, -86], [40, -46], [44, -24]);
  curve([54, -30], [56, -44], [54 + side * 8, -58]);
  curve([86, -14], [84, 100], [0, 104]);
  c.closePath();
}

function flame(c, rng, i) {
  const bend = [-26, 18, 34, -8][i] + rng.range(-5, 5);
  const side = [1, 0.7, 1.15, 0.85][i];
  c.translate(0, 8);
  c.lineJoin = 'round';
  traceFlame(c, bend, side, 1);
  c.lineWidth = 13;
  c.strokeStyle = INK;
  c.stroke();
  for (const [size, color] of [[1, '#ea4b16'], [0.79, '#ff8a1c'], [0.55, '#ffcf4a'], [0.31, '#fff4cf']]) {
    traceFlame(c, bend * 0.9, side, size);
    c.fillStyle = color;
    c.fill();
  }
}

export function createSheet() {
  const rng = createRng(77);
  const el = document.createElement('canvas');
  Object.assign(el, { width: CELL * SHEET.across, height: CELL * SHEET.down });
  const c = el.getContext('2d');
  [puff, wisp, flame].forEach((draw, row) => {
    for (let i = 0; i < SHEET.across; i++) {
      c.save();
      c.translate((i + 0.5) * CELL, (row + 0.5) * CELL);
      draw(c, rng, i);
      c.restore();
    }
  });
  const map = new CanvasTexture(el);
  map.colorSpace = SRGBColorSpace;
  return map;
}
