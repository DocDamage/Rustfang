// Everyone in the match in order: on the results screen, and while the scores button is held.
import { pointsOf } from '../arena/venues/scoring.js';
import { raceMode, pointMode } from '../config/spectacle.js';
import { placeIn } from '../core/bout.js';
import { css, fill, make } from './dom.js';
import { lifeMarks } from './lives.js';

const PLACES = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'];
export const placeName = (n) => PLACES[n] ?? `${n}th`;

/** Fighters still in it come first, most lives and then most armor on top; then the rest, last one out first. */
function ranked({ bout, fighters }) {
  const count = fighters.length;
  return [...fighters].sort((a, b) => (
    placeIn(bout, a, count) - placeIn(bout, b, count) || b.lives - a.lives
      || b.armor / b.def.armor - a.armor / a.def.armor));
}

export function drawStandings(world) {
  const { bout, fighters, hero } = world;
  const over = bout.phase === 'over' || bout.phase === 'ending';
  const rows = ranked(world).map((f) => {
    const row = make('li', `${f === hero ? 'mine' : ''} ${f.lives > 0 ? '' : 'out'}`);
    row.style.setProperty('--own', css(f.def.signature));
    const place = f.lives > 0 && !over ? '' : placeName(placeIn(bout, f, fighters.length));
    const { show } = world;
    let result = f.kills === 1 ? '1 wreck' : f.kills + ' wrecks';
    if (bout.mode) result = Math.floor(bout.mode.stats.get(f)?.score ?? 0) + ' pts';
    if (show && pointMode(show.mode)) result = pointsOf(show, f) + ' pts';
    if (show && raceMode(show.mode)) result = (show.scores.get(f)?.cleared ?? 0) + ' gates';
    if (show?.mode === 'Team battle') result = 'Crew ' + (fighters.indexOf(f) % 2 + 1);
    const bar = make('i');
    bar.style.transform = `scaleX(${(f.armor / f.def.armor).toFixed(3)})`;
    return fill(row, make('span', 'rank', place), fill(make('b', '', f.def.name),
      fill(make('span', 'lives'), ...lifeMarks(Math.min(10,f.lives)))),
      fill(make('div', 'rank-bar'), bar), make('span', 'rank-kills', result));
  });
  return fill(make('ul', 'standings'), ...rows);
}
