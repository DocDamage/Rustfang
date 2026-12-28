// Top of the screen: who is still in it and with how many lives, and a short record of who wrecked whom.
import { allied } from '../core/teams.js';
import { css, fill, make, textSetter } from './dom.js';
import { lifeMarks } from './lives.js';

const LINES = 3;
const LASTS = 5.5; // seconds a line stays

function named(f) {
  const node = make('b', '', f.def.name);
  node.style.color = css(f.def.signature);
  return node;
}

export function createRivals(events) {
  const count = make('strong');
  const pips = make('div', 'pips');
  const root = fill(make('div', 'rivals'), count, pips);
  const feed = make('ul', 'feed');
  const setCount = textSetter(count);
  let shown = null;
  let marks = [];
  const lines = [];

  events.on('challenge', ({ name, count, goal }) => {
    const line = fill(make('li'), make('b', '', name), make('em', '', count === goal ? 'CLEAR' : count + '/' + goal));
    append(line);
  });
  function append(line) {
    feed.append(line);
    lines.push({ line, left: LASTS });
    if (lines.length > LINES) lines.shift().line.remove();
  }

  events.on('killed', ({ target, by, finished }) => {
    const line = make('li');
    const out = target.lives > 0 ? [] : [make('em', '', 'OUT')];
    const deed = finished ? 'FINISHED' : 'wrecked';
    if (by) fill(line, named(by), make('span', '', deed), named(target), ...out);
    else fill(line, named(target), make('span', '', 'wrecked itself'), ...out);
    append(line);
  });
  events.on('bout', () => {
    for (const { line } of lines.splice(0)) line.remove();
  });

  function drawPips(bout, fighters) {
    shown = bout;
    marks = fighters.map((f) => {
      const pip = make('i');
      pip.style.setProperty('--own', css(f.def.signature));
      return { f, pip, lives: -1 };
    });
    pips.replaceChildren(...marks.map((mark) => mark.pip));
  }

  return {
    root, feed,
    update(world, dt) {
      const { bout, fighters, hero } = world;
      if (bout && (bout !== shown || marks.length !== fighters.length)) drawPips(bout, fighters);
      const left = fighters.filter((f) => f.lives > 0 && f !== hero && !allied(world, hero, f)).length;
      setCount(left === 1 ? '1 ENEMY LEFT' : `${left} ENEMIES LEFT`);
      for (const mark of marks) {
        if (mark.lives === mark.f.lives) continue;
        mark.lives = mark.f.lives;
        mark.pip.replaceChildren(...lifeMarks(mark.lives));
      }
      for (const item of lines) item.left -= dt;
      while (lines.length && lines[0].left <= 0) lines.shift().line.remove();
    },
  };
}
