// The scoreboard of a ball game, what just happened, the timing meter and what each button is for right now.
import { Vector3 } from 'three';
import { fallbackPortrait, portrait } from '../drivers/portrait.js';
import { ICONS } from '../sports/play/buttons.js';
import { buttonIcon } from './button-icon.js';
import { classSetter, fill, make, textSetter } from './dom.js';

function face() {
  const node = make('img', 'sport-face');
  let last = '';
  node.alt = '';
  return { node, set(man) {
    const key = man.id + man.alt;
    if (key === last) return;
    last = key;
    node.onerror = () => {
      node.onerror = null;
      node.src = fallbackPortrait(man.id, man.alt);
    };
    node.src = portrait(man.id, man.alt);
  } };
}

function side(team) {
  const root = make('div', `sport-side side-${team}`), name = make('b'), score = make('strong'), who = face();
  fill(root, who.node, name, score);
  return { root, who, name: textSetter(name), score: textSetter(score), ball: classSetter(root, 'has-ball') };
}

/** Bases with somebody on them, seen from behind the plate, and lamps for balls, strikes and outs. */
function diamond() {
  const root = make('div', 'sport-diamond'), bags = [1, 2, 3].map((n) => make('i', `bag bag-${n}`));
  const lamps = [['B', 3], ['S', 2], ['O', 2]].map(([word, many]) => {
    const row = make('span', `lamps lamps-${word}`, word), dots = Array.from({ length: many }, () => make('i'));
    return { root: fill(row, ...dots), dots };
  });
  fill(root, fill(make('div', 'bags'), ...bags), fill(make('div', 'counts'), ...lamps.map((l) => l.root)));
  return { root, set({ bases, count }) {
    bags.forEach((bag, i) => bag.classList.toggle('on', Boolean(bases[i])));
    lamps.forEach(({ dots }, i) => dots.forEach((dot, k) => dot.classList.toggle('on', count[i] > k)));
  } };
}

export function createSportHud(input) {
  const root = make('div', 'sport-hud'), sides = [side(0), side(1)], middle = make('div', 'sport-middle');
  const clock = make('b', 'sport-clock'), line = make('span', 'sport-line'), place = make('small'), bases = diamond();
  const note = make('div', 'sport-note'), meter = make('div', 'sport-meter'), fillBar = make('i', 'fill'),
    mark = make('i', 'mark');
  const plate = make('div', 'sport-plate'), mine = face(), mineName = make('b'), foot = make('footer', 'sport-prompts');
  fill(middle, clock, bases.root, line, place);
  fill(root, fill(make('div', 'sport-board'), sides[0].root, middle, sides[1].root), note, fill(meter, mark, fillBar),
    fill(plate, mine.node, mineName), foot);
  // Football puts the button for each receiver over his head.
  const tags = [0, 1].map(() => make('b', 'sport-tag'));
  root.append(...tags);
  root.hidden = true;
  const set = { clock: textSetter(clock), line: textSetter(line), place: textSetter(place), note: textSetter(note),
    mine: textSetter(mineName) };
  const at = new Vector3();
  let shown = '', said = null;

  function prompts(man) {
    const list = [...man.list, ['pause', 'Pause']], key = list.join('/') + input.device + input.padType
      + input.bindingVersion;
    if (key === shown) return;
    shown = key;
    foot.replaceChildren(...list.flatMap(([name, label]) => {
      const icon = buttonIcon(input, 'robot', ICONS[name] ?? name);
      icon.textContent = icon.textContent.replace(/^(Tap|Hold) /, '');
      return icon.textContent ? [fill(make('span', 'prompt'), icon, make('span', '', label))] : [];
    }));
  }

  function drawTags(game, cast, camera) {
    tags.forEach((tag, i) => {
      const [man, button] = game.tags?.[i] ?? [], view = man && cast.viewOf(man.f);
      if (view) at.set(view.motion.x, view.motion.y + man.height + 0.5, view.motion.z).project(camera);
      tag.hidden = !view || at.z > 1 || Math.abs(at.x) > 1 || Math.abs(at.y) > 1;
      if (tag.hidden) return;
      tag.style.left = `${(at.x * 50 + 50).toFixed(2)}%`;
      tag.style.top = `${(50 - at.y * 50).toFixed(2)}%`;
      const key = button + input.device + input.padType + input.bindingVersion;
      if (tag.dataset.key === key) return;
      tag.dataset.key = key;
      tag.textContent = buttonIcon(input, 'robot', ICONS[button]).textContent.replace(/^(Tap|Hold) /, '');
    });
  }

  /** The meter stands beside whoever it belongs to. */
  function drawMeter(game, man, view, camera) {
    const { meter: m } = game, from = m?.from ?? 0, now = m ? (m.now ?? man.clock) - from : 0;
    meter.hidden = !m || m.man !== man || !view || now < 0;
    if (meter.hidden) return;
    const { x, y, z } = view.motion, long = m.length - from;
    at.set(x, y + 1.5, z).project(camera);
    meter.style.left = `${(at.x * 50 + 50).toFixed(2)}%`;
    meter.style.top = `${(50 - at.y * 50).toFixed(2)}%`;
    fillBar.style.transform = `scaleY(${Math.min(1, (m.at !== undefined ? m.at - from : now) / long).toFixed(3)})`;
    mark.style.bottom = `${(((m.ideal - from) / long) * 100).toFixed(1)}%`;
    meter.dataset.q = m.q === undefined ? '' : m.q > 0.92 ? 'best' : m.q > 0.6 ? 'good' : 'poor';
  }

  return {
    root,
    refresh() { shown = ''; },
    update(world, cast, camera) {
      const { sport } = world;
      root.hidden = !sport;
      if (!sport) return;
      const { game, men } = sport, board = game.board();
      for (const [team, one] of sides.entries()) {
        one.who.set(men[team]);
        one.name(men[team].name.replace(/^(The|Dr|Mr|Mrs|Miss|Sister|Father|Judge) /, '').split(' ')[0].toUpperCase());
        one.score(String(sport.score(team)));
        one.ball(board.ball === team);
      }
      root.dataset.sport = sport.kind;
      set.clock(board.clock === null || board.clock === undefined ? '' : String(board.clock));
      set.line(board.tag || board.line || '');
      set.place(sport.venue.name);
      bases.root.hidden = !board.bases;
      if (board.bases) bases.set(board);
      const { note: word } = sport, live = word && world.time < word.until;
      note.classList.toggle('open', Boolean(live));
      if (word !== said) {
        said = word;
        note.dataset.tone = word?.tone ?? '';
        set.note(word?.text ?? '');
      }
      const man = sport.controlled[0];
      plate.hidden = !man;
      if (!man) return;
      mine.set(man);
      set.mine(man.name);
      drawMeter(game, man, cast.viewOf(man.f), camera);
      const early = world.bout.phase === 'ending' || world.bout.phase === 'over';
      foot.hidden = early;
      if (!early) prompts({ list: game.prompts(man) });
      drawTags(game, cast, camera);
    },
  };
}
