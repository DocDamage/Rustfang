// The move list: held open with View or Tab, two pages long, and ticked off as each combo lands.
import { contestantLibrary } from '../contestants/catalog.js';
import { bookOf } from '../combat/combo-book.js';
import { TRAVERSAL } from '../config/traversal.js';
import { buttonIcon, describe } from './button-icon.js';
import { fill, make } from './dom.js';
import { bigMoves, carMoves, combosOf, GRAB_MOVES, travelMoves } from './move-data.js';

const lists = new Map();

function combosFor(def) {
  if (!lists.has(def.id)) lists.set(def.id, combosOf(def.id, bookOf({ def })));
  return lists.get(def.id);
}

export function createMoveList(input, events, hero) {
  const root = make('section', 'moves');
  const count = make('p', 'moves-count');
  const turnHint = make('p', 'moves-turn');
  const title = make('h2');
  const body = make('div');
  fill(root, fill(make('header'), title, count, turnHint), body);
  const landed = new Set();
  let stale = true;
  let shown = null;
  let page = 0;

  events.on('hit', (hit) => {
    if (hit.attacker !== hero) return;
    const { name } = hit.attacker.combo;
    if (landed.has(name) || !combosFor(hit.attacker.def).some((combo) => combo.name === name)) return;
    landed.add(name);
    stale = true;
  });

  const tallyOf = (def) => combosFor(def).filter(({ name }) => landed.has(name)).length;

  function row(combo) {
    const item = make('li', landed.has(combo.name) ? 'done' : '');
    const steps = make('span', 'steps');
    for (const step of combo.steps) {
      const word = step === step.toUpperCase();
      steps.append(word ? make('b', 'step-word', step) : buttonIcon(input, step === 'carMove' ? 'car' : 'robot', step));
    }
    return fill(item, steps, make('strong', '', combo.name), make('small', '', combo.note));
  }

  const grid = (moves) => fill(make('ul', 'moves-grid'), ...moves.map(row));

  const onWheels = (id) => {
    const moves = carMoves(id);
    return moves.length ? [grid(moves), make('h2', '', 'SPECIAL MOVES')] : [];
  };

  /** Each page starts with the heading at the top of the panel. */
  const pages = [
    (def) => ({ name: `${def.name} COMBOS`, tally: `${tallyOf(def)} of ${combosFor(def).length} landed`,
      parts: [grid(combosFor(def)), make('h2', '', 'GRABBING'), grid(GRAB_MOVES)] }),
    (def) => ({ name: 'BIG MOMENTS', tally: '',
      parts: [...onWheels(def.id), grid(bigMoves(def.id)), make('h2', '', 'GETTING ABOUT'),
        grid(travelMoves(TRAVERSAL[def.id]))] }),
  ];

  function contestantPage(spec) {
    const all = contestantLibrary(spec, true);
    const groups = page === 0 ? ['Combat', 'Specials'] : ['Weapons', 'Traversal', 'Partnership'];
    const parts = groups.flatMap((group) => [
      make('h2', '', group),
      grid(all.filter((move) => move.group === group).map((move) => ({ ...move, steps: [], note: move.input }))),
    ]);
    return { name: spec.name, tally: '', parts };
  }

  function fitPage() {
    if (!root.classList.contains('open')) return;
    root.style.zoom = '1';
    const fit = Math.min(innerWidth * 0.94 / root.offsetWidth, innerHeight * 0.93 / root.scrollHeight);
    root.style.zoom = String(Math.min(fit, Math.max(1, innerHeight / 840) * input.options.textScale));
  }
  addEventListener('resize', fitPage);

  function draw(def) {
    stale = false;
    shown = def;
    const { name, tally, parts } = def.machine ? contestantPage(def) : pages[page](def);
    title.textContent = name;
    count.textContent = tally;
    body.replaceChildren(...parts);
    const pad = input.device === 'pad';
    const keys = pad ? ['weaponPrev', 'weaponNext'].map((action) => describe(input, 'robot', action).text)
      : [input.keys.locked ? 'Mouse wheel' : 'Left / Right'];
    turnHint.replaceChildren(...keys.map((text) => make('span', 'icon icon-wide', text)),
      make('span', '', `Page ${page + 1} of ${pages.length}`));
    fitPage();
  }

  return {
    root, landed,
    refresh: () => { stale = true; },
    turn(step) {
      page = (page + step + pages.length) % pages.length;
      stale = true;
      if (root.classList.contains('open')) draw(shown);
    },
    show(open, def) {
      root.classList.toggle('open', open);
      if (open && (stale || shown !== def)) draw(def);
    },
  };
}
