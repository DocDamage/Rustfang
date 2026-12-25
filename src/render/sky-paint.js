// Paints the sky: brushed bands of dusk, inked clouds, and a far skyline lost in the haze.
import { SKY } from '../config/weather.js';
import { css } from '../core/color.js';

const WIDE = 2048;
const TALL = 768;
const HORIZON = TALL * 0.885;
const INK = '23,19,28';

/** Draws something three times, so it carries on over the join. */
function wrapped(c, draw) {
  for (const shift of [-WIDE, 0, WIDE]) {
    c.save();
    c.translate(shift, 0);
    draw();
    c.restore();
  }
}

function bands(c, rng) {
  const wash = c.createLinearGradient(0, 0, 0, HORIZON);
  wash.addColorStop(0, css(SKY.top));
  wash.addColorStop(0.42, css(SKY.top));
  wash.addColorStop(0.74, css(SKY.middle));
  wash.addColorStop(1, css(SKY.low));
  c.fillStyle = wash;
  c.fillRect(0, 0, WIDE, HORIZON);
  c.fillStyle = css(SKY.low);
  c.fillRect(0, HORIZON - 1, WIDE, TALL - HORIZON + 1);
  const x = SKY.sunTurn * WIDE;
  wrapped(c, () => {
    c.save();
    c.translate(x, HORIZON);
    c.scale(3.1, 1);
    for (const [r, a] of [[205, 0.16], [150, 0.22], [98, 0.3], [52, 0.42]]) {
      c.fillStyle = `${css(SKY.glow)}${Math.round(a * 255).toString(16).padStart(2, '0')}`;
      c.beginPath();
      c.arc(0, 0, r, Math.PI, 0);
      c.fill();
    }
    c.restore();
  });
  // Long dry-brush strokes across the whole of it.
  for (let i = 0; i < 260; i++) {
    const y = rng.range(HORIZON * 0.12, HORIZON);
    const long = rng.range(90, 520);
    const at = rng.range(0, WIDE);
    c.strokeStyle = `rgba(${rng.next() < 0.5 ? INK : '255,236,200'},${rng.range(0.02, 0.065)})`;
    c.lineWidth = rng.range(1, 7);
    wrapped(c, () => {
      c.beginPath();
      c.moveTo(at, y);
      c.quadraticCurveTo(at + long / 2, y + rng.range(-5, 5), at + long, y + rng.range(-3, 3));
      c.stroke();
    });
  }
}

/** The bumps along the top of a cloud, and its ragged flat bottom. */
function cloudShape(rng, wide, tall) {
  const bumps = [];
  for (let x = -wide / 2; x < wide / 2;) {
    const r = rng.range(0.1, 0.23) * wide * (1 - Math.abs(x / wide) * 1.1);
    const lift = tall * (1 - (Math.abs(x) / (wide / 2)) ** 2);
    bumps.push([x, -lift * rng.range(0.55, 1), Math.max(8, r)]);
    x += Math.max(12, r * rng.range(0.9, 1.4));
  }
  return bumps;
}

function traceCloud(c, bumps, wide, grow = 0) {
  c.beginPath();
  for (const [x, y, r] of bumps) {
    c.moveTo(x + r + grow, y);
    c.arc(x, y, r + grow, 0, Math.PI * 2);
  }
  c.moveTo(wide / 2 + grow, 0);
  c.ellipse(0, 0, wide * 0.56 + grow, 14 + grow, 0, 0, Math.PI * 2);
}

function cloud(c, rng, x, y, wide, tall, tone) {
  const bumps = cloudShape(rng, wide, tall);
  const strokes = Array.from({ length: Math.round(wide / 9) }, () => [rng.range(-0.52, 0.52) * wide,
    rng.range(-0.3, 0.12) * tall, rng.range(14, 46)]);
  wrapped(c, () => {
    c.save();
    c.translate(x, y);
    traceCloud(c, bumps, wide, 3.4);
    c.fillStyle = `rgba(${INK},0.86)`;
    c.fill();
    traceCloud(c, bumps, wide);
    c.fillStyle = css(SKY.clouds[tone]);
    c.fill();
    c.clip();
    // Lit from below by what is left of the sun, dark on top.
    c.translate(0, tall * 0.34);
    traceCloud(c, bumps, wide);
    c.fillStyle = 'rgba(226,168,112,0.2)';
    c.fill();
    c.translate(0, tall * 0.3);
    traceCloud(c, bumps, wide);
    c.fillStyle = 'rgba(240,196,132,0.22)';
    c.fill();
    c.translate(0, -tall * 0.64);
    c.strokeStyle = `rgba(${INK},0.5)`;
    for (const [sx, sy, long] of strokes) {
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(sx, sy - tall * 0.3);
      c.lineTo(sx + long * 0.7, sy - tall * 0.3 - long * 0.42);
      c.stroke();
    }
    c.restore();
  });
}

function skyline(c, rng, tone, high) {
  for (let x = 0; x < WIDE;) {
    const w = rng.range(14, 44);
    const h = rng.range(0.25, 1) * high;
    c.fillStyle = css(SKY.skyline[tone]);
    c.fillRect(x, HORIZON - h, w + 1, h + 4);
    if (rng.next() < 0.3) c.fillRect(x + w * 0.45, HORIZON - h - rng.range(6, 22), 2.4, 24);
    c.fillStyle = `${css(SKY.windows)}88`;
    for (let i = 0; i < h / 7; i++) {
      if (rng.next() < 0.45) c.fillRect(x + rng.range(3, w - 5), HORIZON - h + rng.range(4, h - 3), 2.2, 3);
    }
    x += w;
  }
}

export function paintSky(rng) {
  const el = document.createElement('canvas');
  Object.assign(el, { width: WIDE, height: TALL });
  const c = el.getContext('2d');
  bands(c, rng);
  for (let i = 0; i < 9; i++) {
    cloud(c, rng, rng.range(0, WIDE), rng.range(0.34, 0.52) * TALL, rng.range(260, 520), rng.range(50, 92), 0);
  }
  for (let i = 0; i < 13; i++) {
    cloud(c, rng, rng.range(0, WIDE), rng.range(0.56, 0.7) * TALL, rng.range(150, 340), rng.range(30, 58), 1);
  }
  skyline(c, rng, 0, 74);
  for (let i = 0; i < 14; i++) {
    cloud(c, rng, rng.range(0, WIDE), rng.range(0.74, 0.8) * TALL, rng.range(90, 220), rng.range(12, 26), 2);
  }
  skyline(c, rng, 1, 40);
  return el;
}
