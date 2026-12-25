// Reads the active gamepad: hot-plugging, deadzones and response curves.
import { INPUT } from '../../config/input.js';
import { clamp01 } from '../maths.js';
import { detectPadType } from './pad-type.js';

/** Radial deadzone with a response curve. Writes into out.x and out.y (up is positive). */
export function shapeStick(rawX, rawY, curve, out) {
  const size = Math.hypot(rawX, rawY);
  if (size <= INPUT.innerDeadzone) {
    out.x = 0;
    out.y = 0;
    return out;
  }
  const span = 1 - INPUT.innerDeadzone - INPUT.outerDeadzone;
  const power = clamp01((size - INPUT.innerDeadzone) / span) ** curve;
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
  state.poll = (swap) => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = choose(pads);
    state.previous = state.buttons;
    state.device = pad;
    if (!pad) {
      if (state.connected) state.lost = true;
      state.connected = false;
      state.buttons = 0;
      state.rawActive = false;
      state.values.fill(0);
      state.left.x = state.left.y = state.right.x = state.right.y = 0;
      return;
    }
    if (pad.index !== state.index || !state.connected) {
      state.index = pad.index;
      state.type = detectPadType(pad.id);
      state.connected = true;
    }
    readButtons(pad);
    const a = pad.axes;
    shapeStick(a[swap ? 2 : 0] ?? 0, a[swap ? 3 : 1] ?? 0, INPUT.moveCurve, state.left);
    shapeStick(a[swap ? 0 : 2] ?? 0, a[swap ? 1 : 3] ?? 0, INPUT.lookCurve, state.right);
    const sticks = Math.max(Math.abs(a[0] ?? 0), Math.abs(a[1] ?? 0), Math.abs(a[2] ?? 0), Math.abs(a[3] ?? 0));
    state.rawActive = state.buttons !== 0 || sticks > INPUT.padWake;
  };

  function readButtons(pad) {
    let bits = 0;
    const count = Math.min(pad.buttons.length, 32);
    for (let i = 0; i < count; i++) {
      const button = pad.buttons[i];
      const value = button.value || (button.pressed ? 1 : 0);
      const isTrigger = i === 6 || i === 7;
      state.values[i] = value <= INPUT.triggerDeadzone ? 0 : value;
      if (isTrigger ? value > INPUT.triggerPress : button.pressed) bits |= 1 << i;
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
