// Street fights, for whoever draws them.
import { FOLK } from '../../../config/folk.js';
import { luck } from '../../../crowd/cast.js';
import { actAssault, actBout, movesOf, plotOf, strike, take } from './bout.js';
import { guard } from './stance.js';

const plots = new Map();
const KEPT = 32;

/** The fight between two people who squared up at `squared`, looked up or thought out. */
function plotFor(one, other, squared) {
  const seed = Math.floor(luck(one * FOLK.length + other, Math.round(squared * 60)) * 1e9);
  if (!plots.has(seed)) {
    if (plots.size >= KEPT) plots.delete(plots.keys().next().value);
    plots.set(seed, plotOf(one, other, seed));
  }
  return plots.get(seed);
}

/** Poses `p` in their fight with `p.foe`, at time `now`. */
export function actFight(pose, p, now) {
  const { foe } = p;
  if (p.squared < 0) return guard(pose, now);
  const first = p.id < foe.id;
  const plot = first ? plotFor(p.who, foe.who, p.squared) : plotFor(foe.who, p.who, p.squared);
  return actBout(pose, plot, first ? 0 : 1, now - p.squared, now);
}

/** Poses `p` at the side of the machine they are going for. */
export function actMob(pose, p, now) {
  const { kind, n, at } = p.blow;
  return actAssault(pose, p.who, kind, luck(p.who * 7 + n, Math.round(p.since * 60)), now - at, now + p.id);
}

/** One move on its own, for looking at: `which` is its name or, from the end of the list, one of their own three. */
export function playMove(pose, who, which, u, other = false) {
  const list = movesOf(who);
  const move = typeof which === 'number' ? list[list.length - 3 + which] : list.find(({ name }) => name === which);
  const beat = { move, answer: 'hit' };
  guard(pose, u);
  (other ? take : strike)(pose, beat, u, u * move.time);
  return move;
}
