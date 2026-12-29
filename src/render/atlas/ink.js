// Primitives for the building texture atlas.
export const INK = '#1d1922';

export function fill(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

/** Use square ends for mortar joints and metal trim. */
export function stroke(c, rng, x0, y0, x1, y1, width = 4, color = INK) {
  c.strokeStyle = color;
  c.lineWidth = width * .64;
  c.lineCap = 'butt';
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
}

export function frame(c, rng, x, y, w, h, width = 5, color = INK) {
  stroke(c, rng, x, y, x + w, y, width, color);
  stroke(c, rng, x + w, y, x + w, y + h, width, color);
  stroke(c, rng, x + w, y + h, x, y + h, width, color);
  stroke(c, rng, x, y + h, x, y, width, color);
}

export function shape(c, color, points) {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}
