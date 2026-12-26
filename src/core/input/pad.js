// Reads a selected gamepad: normalized logical positions, hot-plugging, and analogue calibration.
import { readGamepads } from './native-pad.js';
import { INPUT } from '../../config/input.js';
import { clamp01 } from '../maths.js';
import { axisValue, cleanCalibration, deviceCalibration, deviceKey, unit } from './calibration.js';
import { detectPadType } from './pad-type.js';

/** Radial deadzone with an optional anti-deadzone and response curve (up is positive). */
export function shapeStick(rawX, rawY, curve, out, inner = INPUT.innerDeadzone, outer = INPUT.outerDeadzone,
  anti = 0) {
  const x = axisValue(rawX);
  const y = axisValue(rawY);
  const size = Math.hypot(x, y);
  if (size <= inner) {
    out.x = out.y = 0;
    return out;
  }
  const power = anti + (1 - anti) * clamp01((size - inner) / Math.max(0.01, 1 - inner - outer)) ** curve;
  out.x = x / size * power;
  out.y = -y / size * power;
  return out;
}

export function createPadReader(getPads = readGamepads) {
  const state = {
    index: -1, type: 'generic', connected: false, lost: false, changed: false, key: '',
    buttons: 0, previous: 0, values: new Float32Array(32), devices: [], preferred: -1, locked: false,
    left: { x: 0, y: 0 }, right: { x: 0, y: 0 }, rawActive: false, device: null,
    calibration: cleanCalibration(), mapped: false, blocked: 0, neutral: true,
  };

  function clear() {
    state.buttons = state.previous = state.blocked = 0;
    state.rawActive = false;
    state.values.fill(0);
    state.left.x = state.left.y = state.right.x = state.right.y = 0;
  }

  function choose(pads) {
    if (state.locked) return pads.find(p => p.index === state.preferred) ?? null;
    return pads.find((p) => p.index === state.preferred)
      ?? pads.find((p) => p.index === state.index && deviceKey(p) === state.key)
      ?? pads[0] ?? null;
  }

  state.poll = (options = {}, focused = true) => {
    if (typeof options === 'boolean') options = { stickSwap: options };
    let pads = [];
    try { pads = Array.from(getPads()).filter((p) => p?.connected); } catch { /* Access can be denied. */ }
    state.devices = pads.map((p) => ({ index: p.index, id: p.id, mapping: p.mapping }));
    const pad = choose(pads);
    const key = pad ? deviceKey(pad) : '';
    state.changed = state.index !== (pad?.index ?? -1) || state.key !== key;
    if (state.changed) {
      if (state.connected) state.lost = true;
      clear();
      state.neutral = true;
    }
    state.device = pad;
    state.key = key;
    state.index = pad?.index ?? -1;
    state.connected = Boolean(pad);
    if (!pad) {
      state.mapped = false;
      return;
    }
    state.type = detectPadType(pad.id);
    const c = deviceCalibration(options, key);
    state.calibration = c;
    state.mapped = pad.mapping === 'standard' || c.enabled;
    if (!focused || !state.mapped) {
      clear();
      state.neutral = true;
      return;
    }
    state.previous = state.buttons;
    readButtons(pad, c);
    const axes = c.enabled ? c.axes : [0, 1, 2, 3];
    const a = (i) => axisValue(pad.axes[axes[i]]);
    const sign = (v) => v ? -1 : 1;
    const leftY = c.deviceMode === 'wheel' ? 0 : (a(1) - c.leftY) * sign(c.invertLeftY);
    shapeStick((a(0) - c.leftX) * sign(c.invertLeftX), leftY,
      c.leftCurve, options.stickSwap ? state.right : state.left, c.leftInner, c.leftOuter, c.leftAnti);
    shapeStick((a(2) - c.rightX) * sign(c.invertRightX), (a(3) - c.rightY) * sign(c.invertRightY),
      c.rightCurve, options.stickSwap ? state.left : state.right, c.rightInner, c.rightOuter, c.rightAnti);
    const moving = Math.max(Math.hypot(state.left.x, state.left.y), Math.hypot(state.right.x, state.right.y));
    if (state.neutral) {
      state.neutral = Boolean(state.buttons || moving > 0.05 || state.values[6] || state.values[7]);
      clear();
      return;
    }
    state.rawActive = Boolean(state.buttons || moving > INPUT.padWake || state.values[6] || state.values[7]);
  };

  function readButtons(pad, c) {
    let bits = 0;
    for (let i = 0; i < 32; i++) {
      const button = pad.buttons[c.enabled ? c.buttons[i] : i];
      const trigger = i === 6 || i === 7;
      let value = unit(button?.value ?? (button?.pressed ? 1 : 0));
      const axis = c.enabled && trigger ? c.triggerAxes[i - 6] : -1;
      if (axis >= 0) {
        const raw = axisValue(pad.axes[axis]);
        const rest = c.triggerRest[i - 6];
        value = unit(rest === 0 ? Math.abs(raw) : (raw - rest) / (-2 * rest));
      }
      state.values[i] = trigger ? unit((value - c.triggerDeadzone) / (1 - c.triggerDeadzone)) : value;
      const down = trigger ? value >= (state.previous & (1 << i) ? c.triggerRelease : c.triggerPress)
        : button?.pressed || value >= 0.5;
      if (down) bits |= 1 << i;
    }
    state.blocked &= bits;
    state.buttons = bits & ~state.blocked;
    for (let i = 0; i < 32; i++) if (state.blocked & (1 << i)) state.values[i] = 0;
  }

  state.suppress = () => {
    state.blocked |= state.buttons;
    state.buttons = state.previous = 0;
    state.values.fill(0);
  };
  state.takeLost = () => {
    const lost = state.lost;
    state.lost = false;
    return lost;
  };
  return state;
}
