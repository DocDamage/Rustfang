// Menu navigation from any device: one step per press, repeating while held.
import { PAD } from './bindings.js';

const FIRST_REPEAT = 0.36;
const NEXT_REPEAT = 0.11;
const KEYS = {
  up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'],
};
const PADS = { up: PAD.UP, down: PAD.DOWN, left: PAD.LEFT, right: PAD.RIGHT };

/** `arrowsOnly` keeps the stick and WASD out of the menu, for screens that use them to move the view. */
export function createMenuInput() {
  return { up: false, down: false, left: false, right: false, confirm: false, back: false, button: -1,
    held: '', wait: 0, arrowsOnly: false };
}

function heldDirection(pad, keys, arrowsOnly) {
  for (const name of Object.keys(PADS)) {
    const codes = arrowsOnly ? KEYS[name].slice(0, 1) : KEYS[name];
    if (pad.buttons & (1 << PADS[name]) || codes.some((code) => keys.down.has(code) || keys.pressed.has(code))) {
      return name;
    }
  }
  if (arrowsOnly) return '';
  const { x, y } = pad.left;
  if (Math.max(Math.abs(x), Math.abs(y)) < 0.45) return '';
  if (Math.abs(x) > Math.abs(y)) return x > 0 ? 'right' : 'left';
  return y > 0 ? 'up' : 'down';
}

export function mapMenu(menu, pad, keys, dt, options = {}) {
  menu.up = false;
  menu.down = false;
  menu.left = false;
  menu.right = false;
  const fresh = pad.buttons & ~pad.previous;
  const direction = heldDirection(pad, keys, menu.arrowsOnly);
  menu.wait -= dt;
  if (direction && (direction !== menu.held || menu.wait <= 0)) {
    menu[direction] = true;
    menu.wait = direction === menu.held ? NEXT_REPEAT : FIRST_REPEAT;
  }
  menu.held = direction;
  const confirm = options.menuNintendo && pad.type === 'nintendo' ? PAD.B : PAD.A;
  const back = confirm === PAD.A ? PAD.B : PAD.A;
  menu.confirm = (fresh & (1 << confirm)) !== 0 || keys.pressed.has('Enter') || keys.pressed.has('Space');
  menu.back = (fresh & (1 << back)) !== 0 || keys.pressed.has('Escape') || keys.pressed.has('Backspace');
  menu.button = fresh ? 31 - Math.clz32(fresh & -fresh) : -1;
}
