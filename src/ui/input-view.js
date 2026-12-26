// Draws the player's live inputs: a controller, or the keys in use.
import { KEYS } from '../core/input/keys.js';
import { keyName, padButtonName, padButtonTint } from '../core/input/pad-type.js';

const INK = '#1d1922';
const PAPER = '#f2ecd8';
const IDLE = '#4a4452';
const HOT = '#ff7a1a';

// Face, shoulder, trigger, menu and d-pad buttons as [index, x, y, width, height].
const PAD_LAYOUT = [
  [6, 20, 4, 52, 13], [7, 188, 4, 52, 13], [4, 20, 20, 52, 13], [5, 188, 20, 52, 13],
  [8, 103, 28, 22, 11], [9, 135, 28, 22, 11],
  [3, 207, 40, 20, 20], [2, 186, 61, 20, 20], [1, 228, 61, 20, 20], [0, 207, 82, 20, 20],
  [12, 84, 78, 14, 14], [13, 84, 106, 14, 14], [14, 70, 92, 14, 14], [15, 98, 92, 14, 14],
];
const KEY_LAYOUT = [
  ['KeyQ', 'Q', 10, 14, 26], ['KeyW', 'W', 40, 14, 26], ['KeyE', 'E', 70, 14, 26], ['KeyR', 'R', 100, 14, 26],
  ['KeyA', 'A', 18, 44, 26], ['KeyS', 'S', 48, 44, 26], ['KeyD', 'D', 78, 44, 26], ['KeyF', 'F', 108, 44, 26],
  ['ShiftLeft', 'SHIFT', 10, 74, 50], ['KeyV', 'V', 64, 74, 26], ['KeyC', 'C', 94, 74, 26],
  ['Space', 'SPACE', 40, 104, 96],
];

export function createInputView(input) {
  const canvas = document.createElement('canvas');
  const ratio = 2;
  canvas.width = 260 * ratio;
  canvas.height = 132 * ratio;
  canvas.className = 'inputs';
  const c = canvas.getContext('2d');
  c.scale(ratio, ratio);

  function key(x, y, w, h, on, label, tint = PAPER) {
    c.fillStyle = on ? HOT : IDLE;
    c.beginPath();
    c.roundRect(x, y, w, h, Math.min(5, h / 2));
    c.fill();
    c.fillStyle = on ? INK : tint;
    c.font = `700 ${h > 18 ? 12 : 9}px "Trebuchet MS", sans-serif`;
    c.fillText(label, x + w / 2, y + h / 2 + 0.5, w - 2);
  }

  function stick(x, y, value, pressed) {
    c.fillStyle = IDLE;
    c.beginPath();
    c.arc(x, y, 21, 0, 7);
    c.fill();
    c.fillStyle = pressed || value.x || value.y ? HOT : PAPER;
    c.beginPath();
    c.arc(x + value.x * 13, y - value.y * 13, 9, 0, 7);
    c.fill();
  }

  function drawPad() {
    const { pad } = input;
    for (const [button, x, y, w, h] of PAD_LAYOUT) {
      const on = (pad.buttons & (1 << button)) !== 0;
      key(x, y, w, h, on, padButtonName(input.padType, button), padButtonTint(input.padType, button));
      const amount = pad.values[button];
      if (button >= 6 && button <= 7 && amount > 0 && !on) {
        c.fillStyle = HOT;
        c.fillRect(x, y + h - 3, w * amount, 3);
      }
    }
    stick(42, 66, pad.left, (pad.buttons & (1 << 10)) !== 0);
    stick(150, 98, pad.right, (pad.buttons & (1 << 11)) !== 0);
  }

  function drawKeys() {
    const { down } = input.keys;
    for (const [original, , x, y, w] of KEY_LAYOUT) {
      const code = KEYS.find((k) => k.original === original && k.group !== input.otherForm)?.code() ?? original;
      key(x, y, w, 26, down.has(code), keyName(code));
    }
    key(176, 20, 30, 40, down.has('Mouse0'), 'L');
    key(210, 20, 30, 40, down.has('Mouse2'), 'R');
    key(176, 64, 64, 50, false, 'MOUSE');
  }

  return {
    canvas,
    draw() {
      c.clearRect(0, 0, 260, 132);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (input.device === 'pad') drawPad();
      else drawKeys();
    },
  };
}
