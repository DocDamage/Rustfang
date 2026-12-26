// The title: left and right choose a fighter, up and down what to play, and anything else starts it.
import { FIGHTER_IDS, FIGHTERS } from '../config/fighters.js';
import { TRAVERSAL } from '../config/traversal.js';
import { PAD } from '../core/input/bindings.js';
import { padButtonName } from '../core/input/pad-type.js';
import { classSetter, fill, make, textSetter } from './dom.js';
import { lettered } from './lettered.js';

// Each bar runs from the weakest fighter to the strongest.
const STATS = [
  ['Armor', (f) => f.armor], ['Speed', (f) => f.topSpeed], ['Flip', (f) => 1 / f.flipTime],
];

function range(read) {
  const all = FIGHTER_IDS.map((id) => read(FIGHTERS[id]));
  return [Math.min(...all), Math.max(...all)];
}

export function createTitleScreen(act, input) {
  const { rounds } = act;
  const mode = make('b', 'mode-name');
  const modeNote = make('span', 'mode-note');
  const step = (text, label, direction) => {
    const node = make('button', 'pick-arrow', text);
    node.type = 'button';
    node.tabIndex = -1;
    node.setAttribute('aria-label', label);
    node.addEventListener('click', () => rounds.nextMode(direction));
    return node;
  };
  const press = make('p', 'title-press');
  const name = make('b', 'pick-name');
  const ride = make('span', 'pick-ride');
  const gear = make('span', 'pick-gear');
  const arrow = (text, label, direction) => {
    const node = make('button', 'pick-arrow', text);
    node.type = 'button';
    node.tabIndex = -1;
    node.setAttribute('aria-label', label);
    node.addEventListener('click', () => act.nextFighter(direction));
    return node;
  };
  const bars = STATS.map(([label, read]) => {
    const bar = make('i');
    const [least, most] = range(read);
    return { node: fill(make('div', 'pick-stat'), make('span', '', label), fill(make('div', 'pick-bar'), bar)),
      set: (f) => { bar.style.transform = `scaleX(${0.25 + 0.75 * ((read(f) - least) / (most - least))})`; } };
  });
  const key = make('span', 'icon icon-wide');
  const setKey = textSetter(key);
  const garage = fill(make('button', 'title-garage'), key, make('span', '', 'Garage: parts and paint'));
  garage.type = 'button';
  garage.tabIndex = -1;
  garage.addEventListener('click', act.garage);
  const card = fill(make('div', 'pick'),
    fill(make('div', 'pick-top'), arrow('◀', 'Previous fighter', -1), name, arrow('▶', 'Next fighter', 1)),
    ride, gear, fill(make('div', 'pick-stats'), ...bars.map((bar) => bar.node)), garage);
  const modes = make('button', 'title-garage', 'Game modes / Championships / Custom (X / M)');
  modes.type = 'button';
  modes.addEventListener('click', act.modeMenu);
  const play = fill(make('div', 'mode'), step('▲', 'Previous mode', -1), fill(make('div'), mode, modeNote, modes),
    step('▼', 'Next mode', 1));
  const root = fill(make('section', 'title open'),
    fill(make('h1'), lettered('RUSTFANG', '#ff7a1a', { lean: -0.03, seed: 3 })),
    fill(make('div', 'title-choices'), card, play), press,
    make('p', 'title-note', 'Best with a controller. Keyboard and mouse work too.'));
  const setName = textSetter(name);
  const setRide = textSetter(ride);
  const setGear = textSetter(gear);
  const setMode = textSetter(mode);
  const setNote = textSetter(modeNote);
  const setPress = textSetter(press);
  const setOpen = classSetter(root, 'open');
  let shown = null;

  return {
    root,
    show: setOpen,
    update() {
      const fight = rounds.mode === 'fight';
      setMode(fight ? rounds.preset.name.toUpperCase() : 'PRACTICE');
      setNote(fight ? rounds.preset.note : 'Dummies, no rivals, and nobody gets wrecked.');
      setPress(rounds.waiting ? `Building your rivals: ${Math.round(rounds.ready * 100)}%`
        : input.device === 'pad' ? 'Press ' + padButtonName(input.padType,
          input.options.menuNintendo && input.pad.type === 'nintendo' ? PAD.B : PAD.A) : 'Press Enter');
      setKey(input.device === 'pad' ? padButtonName(input.padType, PAD.Y) : 'G');
      const f = act.fighter();
      if (f === shown) return;
      shown = f;
      setName(f.name);
      setRide(f.ride);
      setGear(`Signature move: ${TRAVERSAL[f.id].label}`);
      card.style.setProperty('--own', `#${f.signature.toString(16).padStart(6, '0')}`);
      bars.forEach((bar) => bar.set(f));
    },
  };
}
