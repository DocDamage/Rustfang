// A build: one part for each slot, and paint. An empty slot is whatever the fighter came with.
import { PARTS, SLOTS, partsIn } from '../config/parts.js';

export const STOCK = Object.freeze(Object.fromEntries(SLOTS.map((slot) => [slot, null])));

/** A safe copy of the parts of a build from anywhere. */
export const tidyParts = (raw) => Object.fromEntries(SLOTS.map((slot) => {
  const id = raw?.[slot];
  return [slot, typeof id === 'string' && Object.hasOwn(PARTS, id) && PARTS[id].slot === slot ? id : null];
}));

/** Whatever was lying about in the yard. `rng` needs `pick`; `keep` can leave parts out. */
export const randomParts = (rng, keep = () => true) => Object.fromEntries(SLOTS.map((slot) => (
  [slot, rng.pick([null, ...partsIn(slot).filter(keep)])]
)));
