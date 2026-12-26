// Button icons that match whatever the player is holding.
import { KEY_BINDINGS, MOVE_KEYS } from '../core/input/bindings.js';
import { padButtonFor } from '../core/input/map-pad.js';
import { keyName, padButtonName, padButtonTint } from '../core/input/pad-type.js';
import { make } from './dom.js';

const HOLDS = { finisher: 'heavy' }; // held down, on a controller
// The same attack held down needs a key of its own on a keyboard, where holding E is already a heavy.
const HELD = { lightHeld: 'light' };
const STRIKES = { light: 'Tap ', heavy: 'Hold ' };
// Two buttons at once, on a controller.
const CHORDS = { grab: ['aim', 'light'], ultimate: ['turnAround', 'super'], signature: ['aim', 'super'] };
const CAR_CHORDS = { ultimate: ['lookBack', 'super'],
  grab: ['brake', 'gun'], carMove: ['brake', 'fire'], signature: ['brake', 'super'] };
const STICKS = { move: ['L', 'WASD'], look: ['R', 'Mouse'] };

function keyLabel(form, action) {
  if (action === 'carMove') return keyName(KEY_BINDINGS.car.light);
  if (STRIKES[action]) return STRIKES[action] + keyName(KEY_BINDINGS.robot.strike);
  const code = KEY_BINDINGS[form]?.[action] ?? KEY_BINDINGS.both[action];
  return code ? keyName(code) : '';
}

const chordButton = (input, name) => padButtonFor(input.options, name === 'lookBack' || name === 'brake' ? 'car'
  : 'robot', name);

/** Describes the control for an action on the active device. `form` is 'car' or 'robot'. */
export function describe(input, form, action) {
  const onPad = input.device === 'pad';
  if (action === 'move' && !onPad) {
    const { up, left, down, right } = MOVE_KEYS;
    return { text: [up, left, down, right].map(keyName).join(''), tint: '', stick: false };
  }
  if (STICKS[action]) return { text: STICKS[action][onPad ? 0 : 1], tint: '', stick: onPad };
  if (HELD[action]) {
    const held = padButtonFor(input.options, 'robot', HELD[action]);
    const name = onPad ? padButtonName(input.padType, held) : keyName(KEY_BINDINGS.robot.light);
    return { text: 'Hold ' + name, tint: '', stick: false };
  }
  if (!onPad) return { text: keyLabel(form, action), tint: '', stick: false };
  if (action === 'ultimate' && input.options.holdUltimate) {
    const button = padButtonFor(input.options, form, 'super');
    return { text: 'Hold ' + padButtonName(input.padType, button), tint: '', stick: false };
  }
  const chord = (form === 'car' && CAR_CHORDS[action]) || CHORDS[action];
  if (chord) {
    const names = chord.map((name) => padButtonName(input.padType, form === 'car' && name !== 'brake'
      ? padButtonFor(input.options, 'car', name) : chordButton(input, name)));
    return { text: names.join(' + '), tint: '', stick: false };
  }
  if (HOLDS[action]) {
    const held = padButtonFor(input.options, form, form === 'car' ? 'fire' : HOLDS[action]);
    return { text: `Hold ${padButtonName(input.padType, held)}`, tint: '', stick: false };
  }
  const button = padButtonFor(input.options, form, action);
  if (button < 0) return { text: '', tint: '', stick: false };
  return { text: padButtonName(input.padType, button), tint: padButtonTint(input.padType, button), stick: false };
}

export function buttonIcon(input, form, action) {
  const { text, tint, stick } = describe(input, form, action);
  const round = input.device === 'pad' && (stick || text.length <= 1);
  const node = make('span', `icon ${round ? 'icon-round' : 'icon-wide'}${stick ? ' icon-stick' : ''}`, text);
  if (tint) node.style.setProperty('--tint', tint);
  return node;
}
