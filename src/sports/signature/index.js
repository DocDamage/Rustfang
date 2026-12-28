// Every driver's own versions of the big moves. Clips are made the first time somebody asks for them.
import { nightSports } from '../../drivers/nightmare-sports.js';
import { signatureClips } from './build.js';
import { FIRST } from './first.js';
import { SECOND } from './second.js';
import { FOURTH } from './fourth.js';
import { THIRD } from './third.js';

export const ROWS = { ...FIRST, ...SECOND, ...THIRD, ...FOURTH, ...nightSports };
const made = new Map();

/**
 * The eleven signature clips of a driver, by the names in KEY_MOVES. An alternate with a row called `<id>-alt` has its
 * own and otherwise shares the driver's. One without any row plays them by the book.
 */
export function signatureOf(id, alt = false) {
  const key = alt && ROWS[id + '-alt'] ? id + '-alt' : id;
  if (!made.has(key)) made.set(key, signatureClips(ROWS[key] ?? {}));
  return made.get(key);
}
