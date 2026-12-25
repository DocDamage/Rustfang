// Sign-writer's tools for pictures: outlined words, stickers and worn paint.
import { DARK, scratches, specks } from './marks.js';

export const FONT = 'Impact, "Arial Black", sans-serif';
export const CREAM = '#efe3c2';

/** Centred words. `width` squeezes them to fit and `edge` is the outline's thickness. */
export function text(c, words, x, y, size, color, { width, edge = 0, font = `900 ${size}px ${FONT}` } = {}) {
  c.font = font;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  if (edge) {
    c.strokeStyle = DARK;
    c.lineWidth = edge;
    c.strokeText(words, x, y, width);
  }
  c.fillStyle = color;
  c.fillText(words, x, y, width);
}

/** Knocks chips out of a finished picture. */
export function wearAway(c, rng, count, big = 9) {
  c.globalCompositeOperation = 'destination-out';
  specks(c, rng, count, '#000', 1, big);
  scratches(c, rng, 10, 130, 1);
  c.globalCompositeOperation = 'source-over';
}

export function sticker(c, x, y, w, h, back, front, words, turn = 0) {
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.rotate(turn);
  c.fillStyle = DARK;
  c.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12);
  c.fillStyle = back;
  c.fillRect(-w / 2, -h / 2, w, h);
  text(c, words, 0, 3, h * 0.72, front, { width: w * 0.88 });
  c.restore();
}
