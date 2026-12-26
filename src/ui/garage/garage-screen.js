// The garage on screen: the list of slots and paint on the left, what it adds up to on the right, and whatever Mister
// Till has to say about it.
import { CONTEXT_BINDINGS } from '../../core/input/context-bindings.js';
import { PAD } from '../../core/input/bindings.js';
import { padButtonName, padButtonTint } from '../../core/input/pad-type.js';
import { PARTS, SLOT_NAMES, SLOTS } from '../../config/parts.js';
import { classSetter, css, fill, make, textSetter } from '../dom.js';
import { createMenu } from '../menu.js';
import { createStatBars } from './stat-bars.js';

const PAINT = [['main', 'Second color'], ['trim', 'Trim'], ['pattern', 'Ink pattern'], ['decal', 'Decal'],
  ['grime', 'Grime']];
// What works from anywhere on the screen: [what it does, controller button, key, name of the key].
const KEYS = [['flip', PAD.X, 'KeyF', 'F'], ['hideous', PAD.Y, 'KeyR', 'R'], ['test', PAD.RB, 'KeyT', 'T'],
  ['leave', PAD.B, 'Escape', 'Esc']];
const LABELS = { flip: 'Flip', hideous: 'Make it hideous', test: 'Try it in the yard', leave: 'Leave' };

const KEPT = {
  browser: 'Finish people to keep theirs.',
  address: 'Your garage is kept in this page\'s address: bookmark it to come back.',
  page: 'Your garage lasts until this page closes.',
};

/** A part's name, with a padlock when it has not been won yet. */
function named(bench, slot) {
  const node = make('span', bench.owns(slot) ? 'part-name' : 'part-name locked', bench.partName(slot));
  if (!bench.owns(slot)) node.prepend(make('i', 'padlock'));
  return node;
}

export function createGarageScreen(input, bench) {
  const menu = createMenu();
  const name = make('b', 'garage-name');
  const ride = make('span', 'garage-ride');
  const parts = make('span', 'garage-count');
  const hints = make('p', 'garage-hints');
  const bars = createStatBars();
  const bubble = make('p', 'till-says');
  const sheet = fill(make('div', 'garage-sheet'), fill(make('header'), name, ride), menu.root, menu.note, parts);
  const root = fill(make('section', 'garage'), sheet, bars.root, bubble, hints);
  const setName = textSetter(name);
  const setRide = textSetter(ride);
  const setCount = textSetter(parts);
  const setSaying = textSetter(bubble);
  const setTalking = classSetter(bubble, 'open');
  const setOpen = classSetter(root, 'open');
  let device = '';

  const rows = [
    { label: 'Fighter', value: () => bench.fighter.name, adjust: bench.nextFighter,
      note: 'Sets the driver, the supers, the ultimates and how it transforms. One signature can be active.' },
    { label: 'Build', value: () => `${bench.at + 1} of 5`, adjust: bench.nextBuild,
      note: 'Five for every fighter. Whatever you do is saved in the one that is showing.' },
    { label: 'Signature', value: bench.signName, adjust: bench.nextSign,
      note: () => bench.signLabel() + ' / ' + bench.signNote() },
    { heading: 'PARTS' },
    ...SLOTS.map((slot) => ({ label: SLOT_NAMES[slot], value: () => named(bench, slot),
      note: () => bench.partNote(slot), adjust: (by) => bench.nextPart(slot, by) })),
    { heading: 'PAINT' },
    ...PAINT.map(([what, label]) => ({ label, value: () => bench.paintName(what),
      note: what === 'main' ? 'The signature color is not for sale. Everything round it is.' : '',
      adjust: (by) => bench.nextPaint(what, by) })),
    { label: 'Take it all off', note: 'Back to how it came. This build only.', press: bench.strip },
    { label: 'Fight', note: 'Starts a match with this build.', press: bench.fight },
  ];

  function drawHints() {
    device = input.device + input.padType + JSON.stringify(input.options.contexts?.garage);
    const pad = input.device === 'pad';
    hints.replaceChildren(...KEYS.map(([what, button, , key]) => {
      button = input.options.contexts?.garage?.[what] ?? button;
      if (what === 'leave' && input.options.menuNintendo && input.pad.type === 'nintendo') button = PAD.A;
      const icon = make('span', `icon ${pad ? 'icon-round' : 'icon-wide'}`, pad ? padButtonName(input.padType, button)
        : key);
      if (pad) icon.style.setProperty('--tint', padButtonTint(input.padType, button));
      const node = fill(make('button', 'garage-key'), icon, make('span', '', LABELS[what]));
      node.type = 'button';
      node.tabIndex = -1;
      node.addEventListener('click', () => {
        bench[what]();
        refresh();
      });
      return node;
    }), fill(make('span', 'prompt'), make('span', 'icon icon-wide', pad ? 'R' : 'Drag, Q, E'),
      make('span', '', 'Turn it')));
  }

  function refresh() {
    menu.refresh();
    setName(bench.fighter.name);
    setRide(bench.fighter.ride);
    root.style.setProperty('--own', css(bench.fighter.signature));
    setCount(`${bench.total()} of ${Object.keys(PARTS).length} parts are yours. ${KEPT[bench.keptIn()]}`);
    bars.show(bench.statsNow());
  }

  // Rows act first and redraw themselves; the rest of the screen follows.
  for (const row of rows) {
    const act = row.adjust;
    if (act) {
      row.adjust = (by) => {
        const done = act(by);
        refresh();
        done?.then?.(refresh);
      };
    }
  }
  rows.find((row) => row.press === bench.strip).press = () => {
    bench.strip();
    refresh();
  };

  return {
    root,
    open() {
      drawHints();
      menu.show(rows, 2);
      refresh();
      setOpen(true);
    },
    close: () => setOpen(false),
    update() {
      if (device !== input.device + input.padType + JSON.stringify(input.options.contexts?.garage)) {
        drawHints();
        refresh();
      }
      setSaying(bench.till.text);
      setTalking(bench.till.text !== '');
      for (const [what, button, key] of KEYS) {
        const binding = input.options.contexts?.garage?.[what] ?? CONTEXT_BINDINGS.garage[what] ?? button;
        const pressed = what === 'leave' ? input.menu.back
          : input.menu.button === binding || input.keys.fresh.has(key);
        if (!pressed) continue;
        bench[what]();
        if (what === 'flip' || what === 'hideous') refresh();
        return;
      }
      menu.update(input);
    },
  };
}
