// A sports move shown by itself, with nobody at the other end: what to hand the animator for one clip.
import { clipOf, racquetOf, SPORTS } from './book.js';
import { BASE } from './pose.js';

/** The `athlete` state that plays the move `name` from `now`. Balls that leave the hands fly off on their own. */
export function exhibit(id, name, sport, now = 0, alt = false) {
  const clip = clipOf(id, name, alt);
  return { sport: SPORTS[clip.prop] ? clip.prop : sport, stance: BASE[clip.base] ? clip.base : 'stand', move: name,
    at: now, bat: clip.prop === 'bat', mitt: clip.prop === 'glove',
    racquet: racquetOf(clip), place: '', alone: true };
}
