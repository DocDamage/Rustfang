// Sample only after the renderer finishes the frame. Retain at most two distinct panels per bout.
import { fill, make } from './dom.js';

export function createHighlights(world, canvas) {
  const { events } = world;
  let best = [];
  let pending = null;
  let last = -Infinity;
  function offer(score, title) {
    if (!world.bout || world.bout.phase === 'over' || pending?.score >= score) return;
    if (best.length === 2 && best[1].score >= score) return;
    if (world.time - last < 0.8 && score < 90) return;
    pending = { score, title };
  }
  events.on('bout', () => {
    best = [];
    pending = null;
  });
  events.on('fight', () => {
    best = [];
    pending = null;
    last = -Infinity;
    offer(1, 'BELL RINGS!');
  });
  events.on('hit', ({ attacker, damage, heavy }) => {
    if (attacker === world.hero) offer(Math.min(65, damage), heavy ? 'KRUNCH!' : 'POW!');
  });
  events.on('smashed', ({ by }) => { if (by === world.hero) offer(70, 'THROUGH THE WALL!'); });
  events.on('towerFalls', () => offer(75, 'TIMBER!'));
  events.on('killed', ({ by, target, finished }) => {
    if (by === world.hero) offer(finished ? 99 : 82, finished ? 'CURTAINS!' : 'WRECKED!');
    else if (target === world.hero) offer(40, 'OUCH!');
  });
  events.on('lastBlow', () => offer(95, 'LAST BLOW!'));
  return {
    capture() {
      if (!pending) return;
      const panel = make('canvas');
      panel.width = 560;
      panel.height = 315;
      panel.getContext('2d').drawImage(canvas, 0, 0, panel.width, panel.height);
      best = [...best.filter((p) => p.title !== pending.title), { ...pending, panel, time: world.time }]
        .sort((a, b) => b.score - a.score).slice(0, 2);
      pending = null;
      last = world.time;
    },
    page() {
      const cards = best.slice().sort((a, b) => a.time - b.time);
      const page = fill(make('div', 'highlights'), ...cards.map(({ title, panel }) =>
        fill(make('div'), panel, make('b', '', title))));
      const won = world.bout.awards;
      if (won?.length) page.append(make('strong', '', 'Unlocked • ' + won.join(' + ')));
      return page;
    },
  };
}
