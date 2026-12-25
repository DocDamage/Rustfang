// Big words for the screen, cut and inked by the same hand as the noises in the street.
import { lengthOf, letter } from '../lettering/letter.js';
import { make } from './dom.js';

const TALL = 260; // pixels a letter is drawn at; the page scales the picture
const drawn = new Map();

/** A picture of `text`, as tall as its style says. Asking for the same one again gives back the same picture. */
export function lettered(text, fill, { arc = 0, swell = 0, lean = -0.05, seed = 7 } = {}) {
  const key = `${text}/${fill}`;
  if (drawn.has(key)) return drawn.get(key);
  const canvas = make('canvas', 'lettered');
  canvas.width = Math.ceil((lengthOf(text) * (1 + Math.abs(swell) * 0.2) + 0.7) * TALL);
  canvas.height = Math.ceil((1.55 + arc) * TALL);
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', text);
  const c = canvas.getContext('2d');
  c.translate(canvas.width / 2, canvas.height / 2 + (arc * TALL) / 2);
  c.transform(1, lean, -0.1, 1, 0, 0);
  letter(c, text, { size: TALL, fill, arc, swell, weight: 0.27, edge: 0.085, depth: 0.13, seed });
  drawn.set(key, canvas);
  return canvas;
}
