// Movement and the car pedals share keys. Different forms can reuse a key.
import { KEY_BINDINGS, MOVE_KEYS } from './bindings.js';
import { ACTION_LABELS } from './actions.js';

const GROUPS = { move: MOVE_KEYS, ...KEY_BINDINGS };
const MOVEMENT = { up: 'Forward / accelerate', down: 'Back / brake', left: 'Left', right: 'Right' };
const allowed = new RegExp('^(?:Key[A-Z]|Digit\\d|Arrow(?:Left|Right|Up|Down)|Mouse[0-4]|Space|Tab|Escape|'
  + 'Backspace|Enter|ShiftLeft|ControlLeft|ControlRight|AltLeft|AltRight|Numpad[0-9]|Comma|Period|Slash)$');

export const KEYS = Object.entries(GROUPS).flatMap(([group, map]) => Object.keys(map)
  .filter((id) => id !== 'throttle' && id !== 'brake')
  .map((id) => ({ id, group, original: map[id], code: () => map[id],
    name: MOVEMENT[id] ?? (id === 'strike' ? 'Tap light / hold heavy' : ACTION_LABELS[id]) })));

const shared = (key) => key.group === 'move' || key.group === 'both';
const compatible = (a, b) => !shared(a) && !shared(b) && a.group !== b.group;
export const snapshotKeys = () => Object.fromEntries(KEYS.map((k) => [k.group + '.' + k.id, k.code()]));

function pedals() {
  KEY_BINDINGS.car.throttle = MOVE_KEYS.up;
  KEY_BINDINGS.car.brake = MOVE_KEYS.down;
}

export function restoreKeys(saved) {
  for (const k of KEYS) {
    const value = saved?.[k.group + '.' + k.id];
    GROUPS[k.group][k.id] = typeof value === 'string' && allowed.test(value) ? value : k.original;
  }
  if (saved && !saved['both.radio']) {
    // Keep old custom layouts that already used M.
    const used = new Set(KEYS.filter((k) => k.id !== 'radio').map((k) => k.code()));
    KEY_BINDINGS.both.radio = [...'MLKIOPUY'].map((letter) => 'Key' + letter).find((key) => !used.has(key))
      ?? 'Numpad8';
  }
  if (saved && KEYS.some((k) => KEYS.some((o) => k !== o && !compatible(k, o) && k.code() === o.code()))) {
    restoreKeys();
  }
  pedals();
}

export function bindKey(k, code) {
  if (!allowed.test(code)) return 'Choose a letter, number, arrow, modifier or mouse button.';
  const taken = KEYS.find((o) => k !== o && !compatible(o, k) && o.code() === code);
  if (taken) return 'Already assigned to ' + taken.name + '. Choose another key.';
  GROUPS[k.group][k.id] = code;
  pedals();
  return '';
}
