// The pause menu: shows its pages, moves between them and waits for new controller buttons.
import { padButtonName, padButtonTint } from '../core/input/pad-type.js';
import { fill, make } from './dom.js';
import { createMenu } from './menu.js';
import { createPages } from './pages.js';

const HINTS = [['Move', 'Stick', 'Arrows'], ['Choose', 0, 'Enter'], ['Back', 1, 'Esc']];


/** `act` holds what the menu can ask the game to do. */
export function createPauseMenu(input, act) {
  const title = make('h2', '', 'PAUSED');
  const alert = make('p', 'menu-alert');
  const text = make('textarea', 'menu-text');
  text.spellcheck = false;
  text.setAttribute('aria-label', 'Arena as text');
  const table = make('div', 'menu-table');
  const menu = createMenu();
  const hint = make('p', 'menu-hint');
  const box = fill(make('div', 'menu-box'), title, alert, text, table, menu.root, menu.note, hint);
  const root = fill(make('section', 'pause'), box);
  let page = 'main';
  let capture = null;
  const stack = [];
  let exit;
  let keyboard = false;
  const close = make('button', 'page-close', '×');
  close.tabIndex = -1;
  close.ariaLabel = 'Back';
  close.onclick = () => reading ? read(false) : capture ? endCapture() : goBack();
  root.append(close);
  root.addEventListener('mousedown', (e) => {
    if (!keyboard || !capture || e.target === close) return;
    e.preventDefault();
    const done = capture;
    endCapture();
    done('Mouse' + e.button);
    if (e.button === 0) {
      root.addEventListener('click', (ev) => ev.stopPropagation(), { capture: true, once: true });
    }
  }, true);
  let reading = false; // the move list covers the menu

  const say = (words) => { alert.textContent = words; };

  const nav = {
    say, back: goBack, capture: startCapture,
    text: () => text.value,
    moves: () => read(true),
    open(name) {
      stack.push([page, menu.index()]);
      turnTo(name);
    },
    redraw: () => turnTo(page, menu.index()),
    changed() {
      act.optionsChanged();
      menu.refresh();
    },
    copy() {
      text.select();
      // Some browsers refuse the clipboard inside embedded pages; the text is selected either way.
      const refused = () => say('Selected. Press Ctrl+C to copy it.');
      if (!navigator.clipboard) refused();
      else navigator.clipboard.writeText(text.value).then(() => say('Copied.'), refused);
    },
  };
  const pages = createPages(input, act, nav);

  function read(open) {
    reading = open;
    act.showMoves(open);
    root.classList.toggle('reading', open);
  }

  function turnTo(name, index = 0) {
    page = name;
    say('');
    const next = pages[name]();
    title.textContent = next.title;
    text.hidden = !next.text;
    text.value = next.text ?? '';
    table.replaceChildren(...(next.table ? [next.table] : []));
    root.dataset.page = name === 'main' ? act.mode() : name;
    menu.show(next.rows, Math.min(index, next.rows.length - 1));
    drawHint();
  }

  function goBack() {
    if (stack.length) turnTo(...stack.pop());
    else if (exit) exit();
    else if (act.mode() === 'results') act.home();
    else act.resume();
  }

  function startCapture(done, label, keys = false) {
    keyboard = keys;
    if (!keys && !input.pad.connected) {
      say('Connect a controller first, then press a button on it.');
      return;
    }
    capture = done;
    say(`Press the new button for ${label}. Esc cancels.`);
    box.classList.add('capturing');
  }

  function endCapture() {
    capture = null;
    say('');
    box.classList.remove('capturing');
  }

  function drawHint() {
    const pad = input.device === 'pad';
    hint.replaceChildren(...HINTS.map(([label, button, key]) => {
      if (input.options.menuNintendo && input.pad.type === 'nintendo' && typeof button === 'number') button ^= 1;
      const numbered = pad && typeof button === 'number';
      const words = numbered ? padButtonName(input.padType, button) : pad ? button : key;
      const icon = make('span', `icon ${words.length > 1 ? 'icon-wide' : 'icon-round'}`, words);
      if (numbered) icon.style.setProperty('--tint', padButtonTint(input.padType, button));
      return fill(make('span', 'prompt'), icon, make('span', '', label));
    }));
  }

  return {
    root,
    show(message = '', first = 'main', leave = null) {
      stack.length = 0;
      exit = leave;
      read(false);
      endCapture();
      turnTo(first);
      drawHint();
      say(message);
      root.classList.add('open');
    },
    hide() {
      endCapture();
      read(false);
      root.classList.remove('open');
    },
    refresh() {
      drawHint();
      menu.refresh();
    },
    update(pausePressed) {
      if (capture) {
        const { button, back: cancelled } = input.menu;
        const done = capture;
        if (keyboard) {
          const [code] = input.keys.fresh;
          if (!code && !cancelled) return;
          endCapture();
          if (code && code !== 'Escape') done(code);
          return;
        }
        if (button < 0 && !cancelled) return;
        endCapture();
        if (button >= 0) done(button);
        input.flush();
        return;
      }
      if (reading) {
        const { left, right } = input.menu;
        if (left || right) act.turnMoves(right ? 1 : -1);
        if (input.menu.back || input.menu.confirm || pausePressed) read(false);
        return;
      }
      if (input.menu.back) goBack();
      else if (pausePressed && !exit) act.resume();
      else menu.update(input);
    },
  };
}
