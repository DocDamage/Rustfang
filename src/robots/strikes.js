// Shorthand for a fighter's attacks: each is what it winds up from, how it lands, and how it follows through.
import { pose } from './pose.js';

export const TURN = Math.PI * 2;

/** `list` holds [wind, hit, follow, flags] for every move, written over `base`. Any part may be a finished pose. */
export function strikes(base, list) {
  const own = (fields) => (fields instanceof Float32Array ? fields : pose(fields, base));
  return Object.fromEntries(Object.entries(list).map(([id, [wind, hit, follow, flags = {}]]) => (
    [id, { wind: own(wind), hit: own(hit), follow: own(follow), ...flags }])));
}

/** The same blows with the legs drawn up, for use in the air. */
export function lifted(set, legs) {
  const own = (source) => pose({ ...legs, plant: 0 }, source);
  return { ...set, wind: own(set.wind), hit: own(set.hit), follow: own(set.follow) };
}
