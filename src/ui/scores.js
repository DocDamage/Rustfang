// The standings, while the scores button is held during a match.
import { fill, make } from './dom.js';
import { drawStandings } from './standings.js';

const EVERY = 0.4; // seconds between redraws

export function createScores() {
  const list = make('div');
  const root = fill(make('section', 'scores'), make('h2', '', 'STANDINGS'), list);
  let open = false;
  let wait = 0;
  return {
    root,
    show(on, world, dt) {
      wait -= dt;
      if (on && (!open || wait <= 0)) {
        wait = EVERY;
        list.replaceChildren(drawStandings(world));
      }
      if (on !== open) root.classList.toggle('open', on);
      open = on;
    },
  };
}
