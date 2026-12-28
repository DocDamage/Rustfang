// A list menu for controller, keyboard and mouse. Rows can be pressed, adjusted, or both.
import { fill, make } from './dom.js';

/**
 * A row is { label, value?(), press?(), adjust?(direction), heading?, note? }.
 * `note` is text or a function; `value` returns text or a node; `adjust` receives -1 or 1.
 */
export function createMenu({ tabbable = false } = {}) {
  const root = make('ul', 'menu');
  const note = make('p', 'menu-note');
  let rows = [];
  let nodes = [];
  let at = 0;

  function drawRow(row, i) {
    if (row.heading) return make('li', 'menu-heading', row.heading);
    const node = make('li', 'menu-row');
    const button = make('button', '', row.label);
    button.type = 'button';
    button.tabIndex = tabbable ? 0 : -1;
    if (tabbable) {
      button.addEventListener('focus', () => focus(i));
      button.addEventListener('keydown', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || root.closest('.capturing')) return;
        const direction = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!direction) return;
        event.preventDefault();
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') move(direction);
        else if (row.adjust) {
          row.adjust(direction);
          refresh();
        }
      });
    }
    const value = make('span', 'menu-value');
    fill(node, button, value);
    if (row.adjust) fill(node, arrow(row, i, -1, '◀'), arrow(row, i, 1, '▶'));
    node.addEventListener('mousemove', () => focus(i));
    if (row.slider) {
      const bar = make('input', 'impact-range');
      Object.assign(bar, { type: 'range', min: '0', max: '100', step: '5', ariaLabel: row.label });
      bar.oninput = () => {
        focus(i);
        row.slider(Number(bar.value) / 100);
        refresh();
      };
      bar.onkeydown = (e) => e.stopPropagation();
      fill(value, bar, make('output'));
    } else value.addEventListener('click', () => button.click());
    button.addEventListener('click', () => {
      focus(i);
      press();
    });
    return node;
  }

  function arrow(row, i, direction, text) {
    const button = make('button', direction < 0 ? 'menu-less' : 'menu-more', text);
    button.type = 'button';
    button.tabIndex = -1;
    button.setAttribute('aria-label', `${row.label}: ${direction < 0 ? 'previous' : 'next'}`);
    button.addEventListener('click', () => {
      focus(i);
      row.adjust(direction);
      refresh();
    });
    return button;
  }

  function refresh() {
    rows.forEach((row, i) => {
      if (!row.value) return;
      const value = row.value();
      const display = nodes[i].querySelector('.menu-value');
      if (row.slider) {
        display.firstElementChild.value = parseInt(value, 10);
        display.lastElementChild.textContent = value;
      } else if (typeof value !== 'string' || display.textContent !== value) display.replaceChildren(value);
      if (tabbable) {
        const button = nodes[i].querySelector('button');
        const label = display.textContent ? row.label + ', ' + display.textContent : row.label;
        if (button.ariaLabel !== label) button.ariaLabel = label;
      }
    });
    if (rows[at] && !rows[at].heading) drawNote();
  }

  function drawNote() {
    const words = rows[at].note ?? '';
    note.textContent = typeof words === 'function' ? words() : words;
  }

  function focus(i) {
    if (nodes[at]) nodes[at].classList.remove('on');
    at = i;
    nodes[at].classList.add('on');
    drawNote();
  }

  function move(step) {
    let next = at;
    do next = (next + step + rows.length) % rows.length;
    while (rows[next].heading);
    focus(next);
    if (tabbable) nodes[next].querySelector('button').focus({ preventScroll: true });
    nodes[next].scrollIntoView({ block: 'nearest' });
  }

  function press() {
    const row = rows[at];
    const list = rows;
    if (row.press) row.press();
    else row.adjust?.(1);
    if (list === rows) refresh();
  }

  return {
    root, note, refresh,
    focus: () => nodes[at]?.querySelector('button')?.focus(),
    show(list, start = 0) {
      rows = list;
      nodes = rows.map(drawRow);
      root.replaceChildren(...nodes);
      at = 0;
      let first = start;
      while (rows[first].heading) first += 1;
      refresh();
      focus(first);
      nodes[first].scrollIntoView({ block: 'nearest' });
    },
    index: () => at,
    update(input) {
      for (let i = 0; i < rows.length; i++) {
        if (!rows[i].live) continue;
        const value = nodes[i].querySelector('.menu-value');
        const next = String(rows[i].value());
        if (value.textContent !== next) value.textContent = next;
      }
      const { menu } = input;
      if (menu.up) move(-1);
      if (menu.down) move(1);
      const row = rows[at];
      if (row.adjust && (menu.left || menu.right)) {
        row.adjust(menu.left ? -1 : 1);
        refresh();
      }
      if (menu.confirm) press();
    },
  };
}
