// Merges controller, keyboard and mouse into one command per simulation tick.
import { ACT, clearCommand, createCommand } from './actions.js';
import { PAD } from './bindings.js';
import { createKeyboardMouse } from './keyboard-mouse.js';
import { mapKeys } from './map-keys.js';
import { createMenuInput, mapMenu } from './map-menu.js';
import { mapPad, padButtonFor } from './map-pad.js';
import { cancelWeaponWheel, createWeaponWheel, updateWeaponWheel } from './weapon-wheel.js';
import { motionContext, motionOptions } from './motion-layout.js';
import { quickWheel, resetQuick, updateQuick } from './quick-wheel.js';
import { createPadReader } from './pad.js';

export function createInput(canvas, options, { getPads, keyboard = true } = {}) {
  const pad = createPadReader(getPads);
  const keys = keyboard ? createKeyboardMouse(canvas) : { down: new Set(), pressed: new Set(), fresh: new Set(),
    active: false, mouseX: 0, mouseY: 0, wheel: 0, endFrame() {} };
  let chord = {};
  let lastForm = '';
  let padRecent = 0;
  const strike = { time: 0, open: false, eager: false };
  const frame = createCommand();
  const toggles = { boost: false, aim: false };
  const input = {
    pad, keys, options, command: createCommand(), device: 'keys', padType: 'xbox',
    look: { x: 0, y: 0, mouseX: 0, mouseY: 0 }, latched: 0, lastHeld: 0, anyPress: false,
    menu: createMenuInput(), wheel: createWeaponWheel(), quick: quickWheel(), stationCount: 0, context: '',
    partnership: false,
    eager: false, // while set, the keyboard's light and heavy key is heavy at once, for moments that ask for timing
  };

  function pickDevice() {
    const before = input.device;
    if (keys.active && (keys.pressed.size || padRecent <= 0)) input.device = 'keys';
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
  input.poll = (fighter, dt, phase = 'playing') => {
    const form = typeof fighter === 'string' ? fighter : fighter.form;
    input.otherForm = form === 'car' ? 'robot' : 'car';
    if (typeof fighter !== 'string') {
      input.plunging = fighter.tie.kind === 'plunge';
      input.eager = fighter.tie.kind === 'clash' || input.plunging;
      input.escaping = fighter.tie.kind === 'grab' && !fighter.tie.lead;
      input.signs = Boolean(fighter.signed);
    }
    const context = motionContext(fighter);
    const focused = globalThis.document?.visibilityState !== 'hidden'
      && (typeof globalThis.document?.hasFocus !== 'function' || (input.hasFocus?.() ?? document.hasFocus()));
    pad.poll(options, focused);
    if (options.globalPad) {
      options.activeCalibration = pad.connected ? pad.calibration : null;
      options.pad = options.activeCalibration?.layout ?? options.globalPad;
    }
    if (pad.changed || !focused || lastForm && lastForm !== form) {
      pad.suppress();
      input.flush();
    }
    if (context !== input.context && (options.motionLayouts?.[context] || options.motionLayouts?.[input.context])) {
      input.flush();
    }
    input.context = context;
    lastForm = form;
    clearCommand(frame);
    if (pad.connected && pad.mapped && focused) {
      chord.signs = input.signs;
      const layout = motionOptions(options, context);
      mapPad(pad, layout, form, chord, frame, dt);
      const modifier = 1 << padButtonFor(layout, form, form === 'car' ? 'brake' : 'aim');
      if (input.partnership && (pad.buttons & modifier)) {
        const fresh = pad.buttons & ~pad.previous;
        if (frame.pressed & ACT.transform) frame.pressed = (frame.pressed & ~ACT.transform) | ACT.pilot;
        if (fresh & (1 << PAD.UP)) frame.pressed = (frame.pressed & ~ACT.horn) | ACT.recall;
      }
      frame.moveX = pad.left.x;
      frame.moveY = pad.left.y;
    }
    updateWeaponWheel(input.wheel, frame, pad.right, dt,
      phase === 'playing' && options.weaponWheel !== false && pad.connected && focused && !pad.changed);
    const quick = input.quick;
    quick.held = Boolean(frame.held & (quick.kind === 'radio' ? ACT.horn : quick.kind === 'ability' ? ACT.taunt
      : frame.pressed & ACT.horn ? ACT.horn : ACT.taunt));
    updateQuick(quick, frame, pad.right, dt, phase === 'playing' && options.quickWheels !== false
      && !input.wheel.open && pad.connected && focused && !pad.changed, input.stationCount);
    input.hornTapped = Boolean(frame.pressed & ACT.horn);
    strike.eager = input.eager;
    if (focused) mapKeys(keys, form, strike, dt, frame);
    applyToggles();
    input.look.x = (input.wheel.open || quick.open ? 0 : pad.right.x) * (options.invertX ? -1 : 1);
    input.look.y = input.wheel.open || quick.open ? 0 : pad.right.y;
    input.look.mouseX += focused ? keys.mouseX : 0;
    input.look.mouseY += focused ? keys.mouseY : 0;
    input.anyPress = (pad.buttons & ~pad.previous) !== 0 || keys.pressed.size > 0;
    if (focused) mapMenu(input.menu, pad, keys, dt, options);
    else Object.assign(input.menu, { up: false, down: false, left: false, right: false,
      confirm: false, back: false, button: -1, held: '' });
    padRecent = pad.rawActive ? 1.5 : Math.max(0, padRecent - dt);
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
    return switched || pad.changed;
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
    input.look.mouseX = input.look.mouseY = 0;
    pad.suppress();
    cancelWeaponWheel(input.wheel);
    resetQuick(input.quick);
    clearCommand(input.command);
  };
  return input;
}
