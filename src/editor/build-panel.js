// The editor's own interface: the pieces to choose from, the top bar and a line of controls.
import { ARENA } from '../config/arena.js';
import { KINDS, PIECES } from '../arena/pieces.js';
import { padButtonName, padButtonTint } from '../core/input/pad-type.js';
import { fill, make, textSetter } from '../ui/dom.js';
import { CONTEXT_BINDINGS } from '../core/input/context-bindings.js';
import { KEY_HINTS, PAD_HINTS } from './build-keys.js';
import { createInspector } from './inspector.js';
import { pieceIcon } from './piece-icons.js';

function press(text, act, className = '') {
  const node = make('button', `build-button ${className}`, text);
  node.type = 'button';
  node.tabIndex = -1;
  node.addEventListener('click', () => {
    act();
    node.blur();
  });
  return node;
}

export function createBuildPanel(input, edit, act) {
  const name = Object.assign(make('input', 'build-name'), { type: 'text', maxLength: 24, spellcheck: false });
  name.setAttribute('aria-label', 'Arena name');
  name.addEventListener('focus', () => name.select());
  name.addEventListener('input', () => edit.rename(name.value));
  name.addEventListener('keydown', (e) => {
    if (e.code === 'Enter' || e.code === 'Escape') name.blur();
  });
  const undo = press('Undo', act.undo);
  const redo = press('Redo', act.redo);
  const snap = press('', act.grid);
  const count = make('span', 'build-count');
  const bar = fill(make('header', 'build-bar'), name, press('Save', act.save), undo, redo, snap, count,
    press('Menu', act.menu), press('Test drive', act.test, 'main'));

  const choices = new Map(KINDS.map((k) => {
    const node = press('', () => act.choose(k), 'build-kind');
    fill(node, pieceIcon(k), make('span', '', PIECES[k].name));
    return [k, node];
  }));
  const palette = fill(make('section', 'build-box palette'), ...choices.values());
  const inspector = createInspector(edit, act);
  const hints = make('footer', 'build-hints');
  const notice = make('p', 'build-notice');
  const root = fill(make('section', 'build'), bar, palette, inspector.root, notice, hints);
  const setCount = textSetter(count);
  const setSnap = textSetter(snap);
  let hintKey = '';
  let noticeEnd = 0;

  function drawHints() {
    const pad = input.device === 'pad';
    const layout = input.options.contexts?.editor ?? CONTEXT_BINDINGS.editor;
    const key = `${pad}/${input.padType}/${Object.values(layout).join(',')}`;
    if (key === hintKey) return;
    hintKey = key;
    const mapping = Object.fromEntries(Object.entries(CONTEXT_BINDINGS.editor)
      .map(([action, button]) => [button, layout[action]]));
    const rows = pad ? PAD_HINTS.map(([label, ...buttons]) => [label, ...buttons.map((b) => mapping[b] ?? b)])
      : KEY_HINTS;
    hints.replaceChildren(...rows.map(([label, ...buttons]) => {
      const icons = buttons.map((b) => {
        const known = typeof b === 'number';
        const icon = make('span', 'icon icon-wide', known ? padButtonName(input.padType, b) : b);
        if (known) icon.style.setProperty('--tint', padButtonTint(input.padType, b));
        return icon;
      });
      return fill(make('span', 'prompt'), ...icons, make('span', '', label));
    }));
  }

  return {
    root,
    say(text) {
      notice.textContent = text;
      notice.classList.add('open');
      noticeEnd = performance.now() + 1600 + text.length * 45;
    },
    /** `holding` is the kind of piece in hand, or ''. */
    refresh(holding, snapping) {
      if (document.activeElement !== name) name.value = edit.layout.name;
      undo.disabled = !edit.canUndo;
      redo.disabled = !edit.canRedo;
      setSnap(snapping ? 'Snap: on' : 'Snap: off');
      setCount(`${edit.layout.pieces.length} / ${ARENA.pieces} pieces`);
      for (const [k, node] of choices) node.classList.toggle('on', k === holding);
      inspector.refresh();
    },
    update(now) {
      drawHints();
      inspector.update(input.menu, now);
      if (noticeEnd && performance.now() > noticeEnd) {
        noticeEnd = 0;
        notice.classList.remove('open');
      }
    },
  };
}

