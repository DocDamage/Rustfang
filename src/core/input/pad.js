// Reads the active gamepad: hot-plugging, deadzones and response curves.
import { INPUT } from '../../config/input.js';
import { clamp01 } from '../maths.js';
import { detectPadType } from './pad-type.js';

/** Radial deadzone with a response curve. Writes into out.x and out.y (up is positive). */
export function shapeStick(rawX, rawY, curve, out, inner = INPUT.innerDeadzone) {
  const size = Math.hypot(rawX, rawY);
  if (size <= inner) {
    out.x = 0;
    out.y = 0;
    return out;
  }
  const span = 1 - inner - INPUT.outerDeadzone;
  const power = clamp01((size - inner) / span) ** curve;
  out.x = (rawX / size) * power;
  out.y = (-rawY / size) * power;
  return out;
}

export function createPadReader() {
  const state = {
    index: -1, type: 'generic', connected: false, lost: false,
    buttons: 0, previous: 0, values: new Float32Array(32),
    left: { x: 0, y: 0 }, right: { x: 0, y: 0 }, rawActive: false, device: null,
  };

  function choose(pads) {
    const current = pads[state.index];
    if (current?.connected) return current;
    for (const pad of pads) if (pad?.connected) return pad;
    return null;
  }

  /** Polls once per frame. `swap` trades the two sticks. */
  state.poll = (swap, { curve, deadzone, triggerPress = INPUT.triggerPress } = {}) => {
    const response = curve === 'precise' ? 2 : curve === 'linear' ? 1 : null;
    let pads;
    try {
      pads = navigator.getGamepads?.() ?? [];
    } catch {
      pads = []; // Some embedded players do not grant access to the Gamepad API.
    }
    const pad = choose(pads);
    state.previous = state.buttons;
    state.changed = pad?.index !== state.device?.index || pad?.id !== state.device?.id;
    if (state.changed && state.connected) state.lost = true;
    state.device = pad;
    if (!pad) {
      state.connected = false;
      state.buttons = 0;
      state.rawActive = false;
      state.values.fill(0);
      state.left.x = state.left.y = state.right.x = state.right.y = 0;
      return;
    }
    if (state.changed || !state.connected) {
      state.index = pad.index;
      state.type = detectPadType(pad.id);
      state.connected = true;
    }
    readButtons(pad, triggerPress);
    if (state.changed && state.lost) state.previous = state.buttons;
    const a = pad.axes;
    shapeStick(a[swap ? 2 : 0] ?? 0, a[swap ? 3 : 1] ?? 0, response ?? INPUT.moveCurve, state.left, deadzone);
    shapeStick(a[swap ? 0 : 2] ?? 0, a[swap ? 1 : 3] ?? 0, response ?? INPUT.lookCurve, state.right, deadzone);
    const sticks = Math.max(Math.abs(a[0] ?? 0), Math.abs(a[1] ?? 0), Math.abs(a[2] ?? 0), Math.abs(a[3] ?? 0));
    state.rawActive = state.buttons !== 0 || sticks > Math.max(INPUT.padWake, deadzone ?? 0);
  };

  function readButtons(pad, triggerPress) {
    let bits = 0;
    const count = Math.min(pad.buttons.length, 32);
    state.values.fill(0, count);
    for (let i = 0; i < count; i++) {
      const button = pad.buttons[i];
      const value = button.value || (button.pressed ? 1 : 0);
      const isTrigger = i === 6 || i === 7;
      state.values[i] = value <= INPUT.triggerDeadzone ? 0 : value;
      if (isTrigger ? value >= triggerPress : button.pressed) bits |= 1 << i;
    }
    state.buttons = bits;
  }

  /** True once after the active controller disappears. */
  state.takeLost = () => {
    const lost = state.lost;
    state.lost = false;
    return lost;
  };
  return state;
}
