// Paint jobs: a safe copy of one from anywhere, and ones nobody should have to look at.
import { DECALS, FACTORY, GRIME, PATTERNS, SPRAY } from '../config/paint.js';

const known = (list, value, usual) => (typeof value === 'string' && Object.hasOwn(list, value) ? value : usual);

export const tidyPaint = (raw) => Object.freeze({
  main: known(SPRAY, raw?.main, FACTORY.main), trim: known(SPRAY, raw?.trim, FACTORY.trim),
  pattern: known(PATTERNS, raw?.pattern, FACTORY.pattern), decal: known(DECALS, raw?.decal, FACTORY.decal),
  grime: Number.isInteger(raw?.grime) && GRIME[raw.grime] ? raw.grime : FACTORY.grime,
});

// Colours that have no business on the same machine.
const CLASHES = [['mint', 'wine'], ['mustard', 'plum'], ['teal', 'rust'], ['wine', 'olive'], ['plum', 'mint'],
  ['mustard', 'teal'], ['brown', 'mint'], ['navy', 'mustard'], ['bone', 'wine'], ['olive', 'plum']];

/** `rng` needs `next` and `pick`. */
export function hideousPaint(rng) {
  const pair = rng.pick(CLASHES);
  const [main, trim] = rng.next() < 0.5 ? pair : [pair[1], pair[0]];
  const wild = (list) => rng.pick(Object.keys(list).filter((name) => name !== 'none'));
  return tidyPaint({ main, trim, pattern: wild(PATTERNS), decal: wild(DECALS), grime: rng.pick([0, 3, 4]) });
}
