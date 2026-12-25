// Turns the hand-cut alphabet into a real typeface, so words on the page and in the city are all lettered by hand.
import { createRng } from '../core/rng.js';
import { ALPHABET } from './alphabet.js';
import { packFont } from './font-file.js';
import { slab } from './slab.js';

const TALL = 760; // height of a letter, of 1000 to the line
const NARROW = 0.76; // letters are squeezed, so that a line holds as much as it would in an ordinary headline face
const PEN = 0.225;
const GAP = 78;

/** Capitals and small letters are two cuts of the same letter, so a doubled one need not look stamped. */
function cut(ch, seed) {
  const rng = createRng(ch.charCodeAt(0) * 31 + seed);
  const [wide, ...strokes] = ALPHABET[ch];
  const shake = () => rng.range(-0.014, 0.014) * TALL;
  const shapes = [];
  for (const stroke of strokes) {
    let last = null;
    for (let i = 0; i < stroke.length; i += 2) {
      const next = [stroke[i] * TALL * NARROW + shake(), (1 - stroke[i + 1]) * TALL + shake(),
        PEN * TALL * rng.range(0.9, 1.1)];
      if (last) shapes.push(slab(last[0], last[1], next[0], next[1], last[2], next[2]));
      last = next;
    }
  }
  const at = GAP / 2;
  return { wide: Math.round((/\d/.test(ch) ? 0.74 : wide) * TALL * NARROW + GAP),
    shapes: shapes.map((shape) => shape.map(([x, y]) => [Math.round(x + at), Math.round(y)])) };
}

export function buildFont() {
  const glyphs = [{ codes: [], ...cut('?', 1) }];
  for (const ch of Object.keys(ALPHABET)) {
    const small = ch.toLowerCase();
    glyphs.push({ codes: [ch.charCodeAt(0)], ...cut(ch, 1) });
    if (small !== ch) glyphs.push({ codes: [small.charCodeAt(0)], ...cut(ch, 2) });
  }
  return packFont(glyphs, { em: 1000, up: 880, down: -120, tall: TALL });
}

/** Has to finish before anything is painted with it. A browser that turns it down falls back to its own faces. */
export async function installFont() {
  const face = new FontFace('Rustfang', buildFont());
  try {
    document.fonts.add(await face.load());
  } catch (error) {
    console.warn('The lettering could not be used', error);
  }
}
