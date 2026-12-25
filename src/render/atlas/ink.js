// Small drawing helpers that give every painted texture the same hand-inked line.
export const INK = '#1d1922';

export function fill(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

/** A slightly wobbly line. */
export function stroke(c, rng, x0, y0, x1, y1, width = 4, color = INK) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo((x0 + x1) / 2 + rng.range(-1.2, 1.2), (y0 + y1) / 2 + rng.range(-1.2, 1.2));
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

/** Slanted shading strokes, thinning out as they go down. */
export function hatch(c, rng, x, y, w, count, color = INK, width = 3) {
  for (let i = 0; i < count; i++) {
    const at = x + (i / count) * w;
    const long = 14 + (count - i) * rng.range(1.4, 2.4);
    stroke(c, rng, at + long * 0.45, y, at, y + long, width, color);
  }
}

/** Two slanted streaks of reflected light. */
export function glare(c, x, y, w, h, color = '#ffffff26') {
  const lean = h * 0.45;
  for (const [at, wide] of [[0.28, 0.16], [0.52, 0.06]]) {
    const a = x + w * at;
    shape(c, color, [[a + lean, y], [a + lean + w * wide, y], [a + w * wide, y + h], [a, y + h]]);
  }
}
