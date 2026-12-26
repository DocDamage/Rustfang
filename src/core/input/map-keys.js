// Turns keyboard and mouse state into actions for the current form.
import { INPUT } from '../../config/input.js';
import { ACT } from './actions.js';
import { KEY_BINDINGS, MOVE_KEYS } from './bindings.js';

const DIGITAL = {
  both: Object.keys(KEY_BINDINGS.both),
  car: ['handbrake', 'lookBack', 'boost', 'light', 'grab', 'finisher'],
  robot: ['light', 'grab', 'finisher', 'dash'],
};

const axis = (keys, plus, minus) => (keys.down.has(plus) ? 1 : 0) - (keys.down.has(minus) ? 1 : 0);

/** `strike` remembers how long the light/heavy key has been down. */
export function mapKeys(keys, form, strike, dt, out) {
  for (const group of ['both', form]) {
    for (const action of DIGITAL[group]) {
      const code = KEY_BINDINGS[group][action];
      if (keys.down.has(code)) out.held |= ACT[action];
      if (keys.pressed.has(code)) out.pressed |= ACT[action];
    }
  }
  if (keys.wheel > 0) out.pressed |= ACT.weaponNext;
  if (keys.wheel < 0) out.pressed |= ACT.weaponPrev;
  if (form === 'car') {
    if (keys.down.has(KEY_BINDINGS.car.throttle)) out.throttle = 1;
    if (keys.down.has(KEY_BINDINGS.car.brake)) out.brake = 1;
  } else {
    mapStrike(keys, strike, dt, out);
  }
  const x = axis(keys, MOVE_KEYS.right, MOVE_KEYS.left);
  const y = axis(keys, MOVE_KEYS.up, MOVE_KEYS.down);
  if (x || y) {
    const size = Math.hypot(x, y);
    out.moveX = x / size;
    out.moveY = y / size;
  }
}

/** Tap for a light attack, hold for a heavy one. */
function mapStrike(keys, strike, dt, out) {
  const code = KEY_BINDINGS.robot.strike;
  if (keys.pressed.has(code)) {
    strike.time = 0;
    strike.open = !strike.eager;
    if (strike.eager) out.pressed |= ACT.heavy;
  }
  if (keys.down.has(code)) {
    strike.time += dt;
    if (strike.time >= INPUT.tapHoldKey) {
      out.held |= ACT.heavy;
      if (strike.open) out.pressed |= ACT.heavy;
      strike.open = false;
    }
  } else if (strike.open) {
    strike.open = false;
    out.pressed |= ACT.light;
  }
}
