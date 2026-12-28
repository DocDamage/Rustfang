// Every sports move by name: the shared ones, and each driver's own. Ask for `signature:dunk` to get theirs.
import { BASEBALL as DIAMOND } from './moves/baseball.js';
import { BASEBALL_WAYS } from './moves/baseball-ways.js';
import { BASKETBALL as COURT } from './moves/basketball.js';
import { BASKETBALL_WAYS } from './moves/basketball-ways.js';
import { CHEERS } from './moves/cheers.js';
import { COMMON as SIDELINES } from './moves/common.js';
import { DUGOUT, HARDWOOD, TURF } from './moves/extras.js';
import { FOOTBALL as GRIDIRON } from './moves/football.js';
import { FOOTBALL_WAYS } from './moves/football-ways.js';
import { MOODS } from './moves/moods.js';
import { PICKLEBALL } from './moves/pickleball.js';
import { SOCCER } from './moves/soccer.js';
import { SOFTBALL } from './moves/softball.js';
import { TENNIS } from './moves/tennis.js';
import { signatureOf } from './signature/index.js';

const BASKETBALL = [...COURT, ...BASKETBALL_WAYS, ...HARDWOOD], BASEBALL = [...DIAMOND, ...BASEBALL_WAYS, ...DUGOUT];
const FOOTBALL = [...GRIDIRON, ...FOOTBALL_WAYS, ...TURF];
export const COMMON = [...SIDELINES, ...CHEERS, ...MOODS];
export const SPORTS = {
  basketball: { name: 'Basketball', clips: BASKETBALL, own: ['shot', 'dunk', 'handle', 'hoop'] },
  baseball: { name: 'Baseball', clips: BASEBALL, own: ['stance', 'swing', 'pitch', 'homer'] },
  football: { name: 'Football', clips: FOOTBALL, own: ['pass', 'juke', 'score'] },
  soccer: { name: 'Soccer', clips: SOCCER, own: [] },
  tennis: { name: 'Tennis', clips: TENNIS, own: [] },
  pickleball: { name: 'Pickleball', clips: PICKLEBALL, own: [] },
  softball: { name: 'Softball', clips: SOFTBALL, own: [] },
};
const shared = new Map(), ways = new Map();
for (const clip of [...Object.values(SPORTS).flatMap(({ clips }) => clips), ...COMMON]) {
  if (shared.has(clip.name)) throw Error('Two sports moves are called ' + clip.name);
  shared.set(clip.name, clip);
  if (clip.like) ways.set(clip.like, [...(ways.get(clip.like) ?? [clip.like]), clip.name]);
}
export const CLIP_NAMES = [...shared.keys()];

export function clipOf(id, name, alt = false) {
  const found = name.startsWith('signature:') ? signatureOf(id, alt)[name.slice(10)] : shared.get(name);
  if (!found) throw Error('No sports move called ' + name);
  return found;
}

/** When a move strikes the ball or lets go of it. */
export const hitOf = (clip) => clip.hits[0] ?? clip.release;
/** The racquet or paddle a move is made with, or ''. */
export const racquetOf = ({ prop }) => (prop === 'racquet' || prop === 'paddle' ? prop : '');

/** Every way of doing a move, the plain one first, or nothing when there is only one. */
export const waysOf = (name) => ways.get(name);

/** 'betweenLegs' becomes 'Between legs'. Signature moves already have a proper name. */
export const titleOf = (name) => {
  const words = /[a-z][A-Z]/.test(name) && !name.includes(' ') ? name.replace(/([A-Z])/g, ' $1').toLowerCase() : name;
  return words[0].toUpperCase() + words.slice(1);
};
