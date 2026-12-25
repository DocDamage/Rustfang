// Small engraved and raised marks shared by every painted surface. All sheets are 512 pixels square.
export const SHEET = 512;
export const DARK = '#1a151e';
export const PALE = '#fff3d6';

function path(c, points, dx, dy) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy)));
}

/** A line cut into the metal: dark, with a lit lower lip. */
export function groove(c, points, width = 5, strength = 1) {
  c.lineJoin = 'round';
  c.lineCap = 'butt';
  c.globalAlpha = 0.34 * strength;
  c.strokeStyle = PALE;
  c.lineWidth = width * 0.7;
  path(c, points, width * 0.75, width * 0.75);
  c.stroke();
  c.globalAlpha = 0.86 * strength;
  c.strokeStyle = DARK;
  c.lineWidth = width;
  path(c, points, 0, 0);
  c.stroke();
  c.globalAlpha = 1;
}

export function rivet(c, x, y, r = 7) {
  c.globalAlpha = 0.75;
  c.fillStyle = DARK;
  c.beginPath();
  c.arc(x + r * 0.2, y + r * 0.28, r * 1.18, 0, 7);
  c.fill();
  c.globalAlpha = 0.5;
  c.fillStyle = PALE;
  c.beginPath();
  c.arc(x - r * 0.12, y - r * 0.16, r * 0.72, 0, 7);
  c.fill();
  c.globalAlpha = 1;
}

/** Rivets evenly spaced from one point to another. */
export function rivets(c, x0, y0, x1, y1, count, r) {
  for (let i = 0; i < count; i++) {
    const k = count > 1 ? i / (count - 1) : 0;
    rivet(c, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, r);
  }
}

export function hexBolt(c, x, y, r = 20) {
  const ring = (radius, turn) => Array.from({ length: 7 }, (_, i) => (
    [x + Math.cos(turn + (i * Math.PI) / 3) * radius, y + Math.sin(turn + (i * Math.PI) / 3) * radius]));
  c.globalAlpha = 0.5;
  c.fillStyle = DARK;
  c.beginPath();
  c.arc(x + 2, y + 3, r * 1.4, 0, 7);
  c.fill();
  c.globalAlpha = 0.38;
  c.fillStyle = PALE;
  path(c, ring(r, 0.3), 0, 0);
  c.fill();
  c.globalAlpha = 1;
  groove(c, ring(r, 0.3), 3.5, 0.9);
}

/** Slanted slots, each with a lit edge. */
export function louvres(c, x, y, w, h, count) {
  const step = h / count;
  for (let i = 0; i < count; i++) {
    c.globalAlpha = 0.9;
    c.fillStyle = DARK;
    c.beginPath();
    c.roundRect(x, y + i * step, w, step * 0.56, step * 0.25);
    c.fill();
    c.globalAlpha = 0.4;
    c.fillStyle = PALE;
    c.fillRect(x + 4, y + i * step + step * 0.6, w - 8, step * 0.13);
  }
  c.globalAlpha = 1;
}

/** Quick pen strokes that shade a corner. */
export function shadeStrokes(c, rng, x, y, w, count, color = DARK, alpha = 0.5) {
  c.globalAlpha = alpha;
  c.strokeStyle = color;
  c.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const at = x + (i / count) * w;
    const long = 12 + (count - i) * rng.range(2.4, 4.4);
    c.lineWidth = rng.range(2, 4);
    c.beginPath();
    c.moveTo(at + long * 0.5, y);
    c.lineTo(at, y + long);
    c.stroke();
  }
  c.globalAlpha = 1;
}

/** Draws something again on the far side of the sheet, so tiles meet without a seam. */
export function wrapped(c, draw) {
  for (const dx of [-SHEET, 0, SHEET]) {
    for (const dy of [-SHEET, 0, SHEET]) {
      c.save();
      c.translate(dx, dy);
      draw();
      c.restore();
    }
  }
}

export function specks(c, rng, count, color, alpha, big) {
  c.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const [x, y, r] = [rng.range(0, SHEET), rng.range(0, SHEET), rng.range(1, big)];
    c.globalAlpha = alpha * rng.range(0.4, 1);
    wrapped(c, () => c.fillRect(x, y, r * rng.range(1, 2), r));
  }
  c.globalAlpha = 1;
}

/** Long fine scratches with a bright heart. */
export function scratches(c, rng, count, reach = 120, alpha = 0.5) {
  c.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const [x, y, a] = [rng.range(0, SHEET), rng.range(0, SHEET), rng.range(-0.5, 0.5) + (i % 4 ? 0 : 1.4)];
    const long = rng.range(reach * 0.25, reach);
    c.globalAlpha = alpha * rng.range(0.4, 1);
    c.strokeStyle = i % 3 ? PALE : DARK;
    c.lineWidth = rng.range(1.2, 3);
    wrapped(c, () => {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * long, y + Math.sin(a) * long);
      c.stroke();
    });
  }
  c.globalAlpha = 1;
}
