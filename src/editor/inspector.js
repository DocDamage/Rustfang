// Sliders for whatever is picked: its sizes, height and direction. Works with mouse, arrow keys and D-pad.
import { PIECES } from '../arena/pieces.js';
import { START } from '../arena/edit.js';
import { fill, make } from '../ui/dom.js';

const HIGH = { pad: 'Throws you up', hoop: 'Hoop height', bars: 'Bar height', rope: 'Pole height',
loop: 'Loop height' };
const LONG = { rope: 'Rope length', bank: 'Turn size' };
const RAISE = ['y', 'Off the ground', 0, 60];
const TURN = ['r', 'Direction', 0, 345];

function rowsFor(edit) {
  if (edit.picked === START) return [TURN];
  const { k } = edit.piece;
  const names = { w: k === 'loop' ? 'Lane width' : 'Width', l: LONG[k] ?? 'Length', h: HIGH[k] ?? 'Height' };
  const sizes = Object.entries(PIECES[k].sizes).map(([key, [least, most]]) => [key, names[key], least, most]);
  return [...sizes, TURN, RAISE];
}

const degrees = (r) => ((Math.round(r) % 360) + 360) % 360;

export function createInspector(edit, act) {
  const title = make('h2');
  const list = make('ul', 'build-sizes');
  const copy = button('Copy', act.copy);
  const remove = button('Delete', act.remove);
  const root = fill(make('section', 'build-box inspector'), title, list, fill(make('div', 'build-pair'), copy, remove));
  let rows = [];
  let at = 0;
  let shown = '';

  function button(text, press) {
    const node = make('button', 'build-button', text);
    node.type = 'button';
    node.tabIndex = -1;
    node.addEventListener('click', press);
    return node;
  }

  const read = (key) => (key === 'r' ? degrees(edit.thing.r) : edit.thing[key]);

  function build() {
    rows = rowsFor(edit).map(([key, label, least, most], i) => {
      const step = key === 'r' ? 15 : 1;
      const value = make('b');
      const slider = make('input');
      Object.assign(slider, { type: 'range', min: least, max: most, step: key === 'r' ? 1 : 0.5, tabIndex: -1 });
      slider.setAttribute('aria-label', label);
      slider.addEventListener('pointerdown', () => {
        at = i;
        edit.mark();
      });
      slider.addEventListener('input', () => edit.set({ [key]: act.snap(key, Number(slider.value)) }));
      slider.addEventListener('change', () => slider.blur());
      const node = fill(make('li'), make('span', '', label), value, slider);
      return { key, step, value, slider, node };
    });
    at = Math.min(at, rows.length - 1);
    list.replaceChildren(...rows.map((row) => row.node));
  }

  return {
    root,
    refresh() {
      const { thing, picked } = edit;
      root.classList.toggle('open', Boolean(thing));
      if (!thing) {
        shown = '';
        return;
      }
      const name = picked === START ? 'Start flag' : PIECES[edit.piece.k].name;
      if (shown !== name) {
        shown = name;
        title.textContent = name;
        copy.parentNode.hidden = picked === START;
        build();
      }
      rows.forEach((row, i) => {
        const value = read(row.key);
        row.value.textContent = row.key === 'r' ? `${value}°` : `${Math.round(value * 10) / 10} m`;
        row.slider.value = value;
        row.node.classList.toggle('on', i === at);
      });
    },
    /** Arrow keys and D-pad: up and down choose a slider, left and right move it. */
    update({ up, down, left, right }, now) {
      if (!edit.thing || !(up || down || left || right)) return;
      if (up || down) at = (at + (down ? 1 : -1) + rows.length) % rows.length;
      else edit.nudge(rows[at].key, (right ? 1 : -1) * rows[at].step, now);
      this.refresh();
    },
  };
}
