// Default layouts. Pad entries are standard Gamepad API button numbers.
export const PAD = {
  A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, MENU: 9, L3: 10, R3: 11,
  UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15,
};

export const PAD_BINDINGS = {
  both: {
    transform: PAD.RB, shield: PAD.LB, jump: PAD.A, super: PAD.R3, weaponPrev: PAD.LEFT,
    weaponNext: PAD.RIGHT, horn: PAD.UP, taunt: PAD.DOWN, board: PAD.VIEW, pause: PAD.MENU,
  },
  car: { throttle: PAD.RT, brake: PAD.LT, gun: PAD.X, fire: PAD.Y, boost: PAD.B, lookBack: PAD.L3 },
  robot: { light: PAD.X, heavy: PAD.Y, dash: PAD.B, aim: PAD.LT, gun: PAD.RT, turnAround: PAD.L3 },
};

export const KEY_BINDINGS = {
  both: {
    transform: 'Space', shield: 'KeyQ', jump: 'KeyR', super: 'KeyF', ultimate: 'KeyG',
    board: 'Tab', pause: 'Escape', gun: 'Mouse0', fire: 'Mouse2',
    slot1: 'Digit1', slot2: 'Digit2', slot3: 'Digit3', horn: 'KeyH', taunt: 'KeyJ',
    signature: 'KeyZ', radio: 'KeyM', pilot: 'KeyU', recall: 'KeyI',
  },
  car: { throttle: 'KeyW', brake: 'KeyS', handbrake: 'KeyV', lookBack: 'KeyC', boost: 'ShiftLeft', light: 'KeyE',
    grab: 'KeyT', finisher: 'KeyX' },
  robot: { strike: 'KeyE', light: 'KeyC', grab: 'KeyT', finisher: 'KeyX', dash: 'ShiftLeft' },
};

export const MOVE_KEYS = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' };

const clone = (layout) => ({ both: { ...layout.both }, car: { ...layout.car }, robot: { ...layout.robot } });

export const defaultPadBindings = () => clone(PAD_BINDINGS);

/** A shared action just moved to `taken`, so the other form's use of that button moves to `spare`. */
function freeButton(layout, group, taken, spare) {
  const rival = layout[group === 'car' ? 'robot' : 'car'];
  for (const name of Object.keys(rival)) if (rival[name] === taken) rival[name] = spare;
}

/** Gives a button to an action, swapping with whichever action in reach already used it. */
export function rebindPad(layout, group, action, button) {
  const previous = layout[group][action];
  const reach = group === 'both' ? ['both', 'car', 'robot'] : [group, 'both'];
  for (const name of reach) {
    for (const other of Object.keys(layout[name])) {
      if (layout[name][other] === button && !(name === group && other === action)) {
        layout[name][other] = previous;
        if (name === 'both' && group !== 'both') freeButton(layout, group, previous, button);
      }
    }
  }
  layout[group][action] = button;
}

/** Keeps only known actions and valid buttons from saved data. */
export function mergePadBindings(saved) {
  const out = defaultPadBindings();
  for (const group of Object.keys(out)) {
    for (const action of Object.keys(out[group])) {
      const value = saved?.[group]?.[action];
      if (Number.isInteger(value) && value >= 0 && value < 32) rebindPad(out, group, action, value);
    }
  }
  return out;
}

// Presets are permutations of logical button positions, retaining unique shared/form bindings.
export const PRESETS = ['Classic', 'Modern action', 'Arcade', 'Competitive'];
export function presetBindings(name) {
  const maps = {
    'Modern action': { 0: 1, 1: 0, 4: 5, 5: 4 },
    Arcade: { 0: 1, 1: 0, 2: 3, 3: 2 },
    Competitive: { 4: 10, 10: 4, 5: 11, 11: 5 },
  };
  const map = maps[name] ?? {};
  const layout = defaultPadBindings();
  for (const group of Object.values(layout)) for (const action of Object.keys(group)) {
    group[action] = map[group[action]] ?? group[action];
  }
  return layout;
}
