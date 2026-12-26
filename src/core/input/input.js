// Merges controller, keyboard and mouse into one command per simulation tick.
import { ACT, clearCommand, createCommand } from './actions.js';
import { createKeyboardMouse } from './keyboard-mouse.js';
import { mapKeys } from './map-keys.js';
import { createMenuInput, mapMenu } from './map-menu.js';
import { mapPad } from './map-pad.js';
import { createPadReader } from './pad.js';

export function createInput(canvas, options) {
  const pad = createPadReader();
  const keys = createKeyboardMouse(canvas);
  let chord = {};
  const strike = { time: 0, open: false, eager: false };
  const frame = createCommand();
  const toggles = { boost: false, aim: false };
  const input = {
    pad, keys, options, command: createCommand(), device: 'keys', padType: 'xbox',
    look: { x: 0, y: 0, mouseX: 0, mouseY: 0 }, latched: 0, lastHeld: 0, anyPress: false,
    menu: createMenuInput(),
    signs: false, // whether whoever is being played has a signature part, and so a use for its chord
    eager: false, // while set, the keyboard's light and heavy key is heavy at once, for moments that ask for timing
  };

  function pickDevice() {
    const before = input.device;
    if (keys.active) input.device = 'keys';
    else if (pad.connected && pad.rawActive) input.device = 'pad';
    if (pad.connected) input.padType = options.icons === 'auto' ? pad.type : options.icons;
    else if (options.icons !== 'auto') input.padType = options.icons;
    return before !== input.device;
  }

  function applyToggles() {
    if (options.boostToggle) holdToToggle('boost', ACT.boost);
    if (options.aimToggle) holdToToggle('aim', ACT.aim);
  }

  function holdToToggle(name, bit) {
    if (frame.pressed & bit) toggles[name] = !toggles[name];
    frame.held = toggles[name] ? frame.held | bit : frame.held & ~bit;
  }

  /** Reads devices once per rendered frame. Presses are latched until a tick uses them. */
  input.poll = (form, dt) => {
    input.otherForm = form === 'car' ? 'robot' : 'car';
    pad.poll(options.stickSwap, options);
    clearCommand(frame);
    if (pad.changed) {
      chord = {};
      toggles.aim = toggles.boost = false;
    }
    chord.signs = input.signs;
    if (pad.connected) {
      mapPad(pad, options, form, chord, frame, dt);
      frame.moveX = pad.left.x;
      frame.moveY = pad.left.y;
    }
    strike.eager = input.eager;
    mapKeys(keys, form, strike, dt, frame);
    applyToggles();
    input.look.x = pad.right.x;
    input.look.y = pad.right.y;
    input.look.mouseX += keys.mouseX;
    input.look.mouseY += keys.mouseY;
    input.anyPress = (pad.buttons & ~pad.previous) !== 0 || keys.pressed.size > 0;
    mapMenu(input.menu, pad, keys, dt);
    const switched = pickDevice();
    input.latched |= frame.pressed;
    const cmd = input.command;
    cmd.moveX = frame.moveX;
    cmd.moveY = frame.moveY;
    cmd.throttle = frame.throttle;
    cmd.brake = frame.brake;
    cmd.held = frame.held;
    cmd.padFire = frame.padFire;
    keys.endFrame();
    return switched;
  };

  /** Hands latched presses to one tick, so a quick tap is never lost or doubled. */
  let repeat = 0;
  input.beginTick = () => {
    const cmd = input.command;
    cmd.pressed = input.latched;
    const mask = input.escaping ? ACT.transform : input.plunging ? ACT.heavy | ACT.light : 0;
    if (!options.holdMash || !(cmd.held & mask)) repeat = 0;
    else if (repeat-- <= 0) {
      cmd.pressed |= cmd.held & mask;
      repeat = 6;
    }
    cmd.released = input.lastHeld & ~cmd.held;
    input.lastHeld = cmd.held | cmd.pressed;
    input.latched = 0;
    return cmd;
  };

  /** Forgets presses, for example when a menu opens or closes. */
  input.flush = () => {
    input.latched = 0;
    input.lastHeld = 0;
    repeat = 0;
    toggles.boost = false;
    toggles.aim = false;
    strike.open = false;
    chord = {};
    clearCommand(input.command);
  };
  return input;
}
