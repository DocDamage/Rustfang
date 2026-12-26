// Turns raw controller state into actions for the current form.
import { ACT } from './actions.js';

const SOUTHPAW = { 4: 5, 5: 4, 6: 7, 7: 6 };

const DIGITAL = {
  both: ['transform', 'shield', 'jump', 'weaponPrev', 'weaponNext', 'horn', 'taunt', 'board', 'pause'],
  car: ['gun', 'fire', 'boost', 'lookBack'],
  robot: ['light', 'heavy', 'dash', 'aim', 'gun', 'turnAround'],
};

const slot = (options, button) => (options.southpaw ? SOUTHPAW[button] ?? button : button);

/** Turns a pressed button back into the one the layout stores. */
export const layoutButton = slot;

/** The physical button for an action, after southpaw is applied. */
export function padButtonFor(options, form, action) {
  const button = options.pad[form]?.[action] ?? options.pad.both[action];
  return button === undefined ? -1 : slot(options, button);
}

/**
 * Fills `out.held` and `out.pressed`. A press needs a fresh physical press, so buttons held through
 * a flip never fire the other form's action by accident.
 */
export function mapPad(pad, options, form, chord, out, dt = 0) {
  const fresh = pad.buttons & ~pad.previous;
  const groups = form === 'car' ? ['both', 'car'] : ['both', 'robot'];
  for (const group of groups) {
    for (const action of DIGITAL[group]) {
      const bit = 1 << slot(options, options.pad[group][action]);
      if (pad.buttons & bit) out.held |= ACT[action];
      if (fresh & bit) out.pressed |= ACT[action];
    }
  }
  if (form === 'car') {
    out.throttle = pad.values[slot(options, options.pad.car.throttle)];
    out.brake = pad.values[slot(options, options.pad.car.brake)];
    mapCarChord(out);
    out.padFire = Boolean(out.held & ACT.fire);
  } else {
    mapRobotChords(out);
  }
  mapStickClicks(pad, options, form, chord, out, dt);
  if (form !== 'car') mapTurn(pad, options, chord, out);
}

/** Brake + guns fires whoever is on board. With nobody there, the guns go off as usual. */
function mapCarChord(out) {
  mapCarMove(out);
  if (out.brake < 0.5 || !(out.held & ACT.gun)) return;
  out.held |= ACT.grab;
  if (out.pressed & ACT.gun) out.pressed |= ACT.grab;
}

/** Brake + fire is the car's own attack. A car without one fires as usual. */
function mapCarMove(out) {
  if (out.brake > 0.5 && out.pressed & ACT.fire) out.pressed |= ACT.carMove;
}

function mapRobotChords(out) {
  if (!(out.held & ACT.aim)) return;
  if (out.held & ACT.gun) {
    // LT + RT fires the selected weapon instead of the guns.
    out.held = (out.held & ~ACT.gun) | ACT.fire;
    if (out.pressed & ACT.gun) out.pressed = (out.pressed & ~ACT.gun) | ACT.fire;
  }
  if (out.pressed & ACT.light) out.pressed |= ACT.grab;
}

/** L3 turns a robot around on release, so that L3 + R3 never faces it the wrong way first. */
function mapTurn(pad, options, chord, out) {
  const bit = 1 << padButtonFor(options, 'robot', 'turnAround');
  if (bit !== 1 << padButtonFor(options, 'car', 'lookBack')) return; // moved to a button of its own
  out.pressed &= ~ACT.turnAround;
  if (pad.buttons & bit) chord.turn ||= (pad.previous & bit) === 0;
  else {
    if (chord.turn && !chord.spent) out.pressed |= ACT.turnAround;
    chord.turn = false;
    chord.spent = false;
  }
  if (chord.ultimate) chord.spent = true;
}

/** Holding the trigger that brakes and aims makes R3 the signature button at once. It stays one until let go. */
function mapSignature(pad, options, form, chord, out) {
  const button = 1 << padButtonFor(options, form, 'super');
  const partner = 1 << padButtonFor(options, 'car', 'lookBack');
  const down = (pad.buttons & button) !== 0;
  const fresh = down && (pad.previous & button) === 0;
  const trigger = (pad.buttons & (1 << padButtonFor(options, form, form === 'car' ? 'brake' : 'aim'))) !== 0;
  if (chord.signs && fresh && trigger && !(pad.buttons & partner)) {
    chord.signature = true;
    out.pressed |= ACT.signature;
  }
  if (chord.signature && down) out.held |= ACT.signature;
}

/** R3 fires the super on release; L3 + R3 is the ultimate and cancels it. */
function mapStickClicks(pad, options, form, chord, out, dt) {
  const superBit = 1 << padButtonFor(options, form, 'super');
  const partnerBit = 1 << padButtonFor(options, 'car', 'lookBack');
  mapSignature(pad, options, form, chord, out);
  const down = (pad.buttons & superBit) !== 0;
  const partner = (pad.buttons & partnerBit) !== 0;
  if (down && !(pad.previous & superBit)) {
    chord.armed = true;
    chord.seconds = 0;
  } else if (down && chord.armed) chord.seconds += Math.min(0.1, dt);
  const held = options.holdUltimate && chord.seconds >= 0.5 - 1e-8;
  if (down && chord.armed && (partner || held) && !chord.ultimate && !chord.signature) {
    chord.ultimate = true;
    out.pressed |= ACT.ultimate;
  }
  if (chord.ultimate && (down || partner)) out.held |= ACT.ultimate;
  if (!down) {
    if (chord.armed && !chord.ultimate && !chord.signature) out.pressed |= ACT.super;
    chord.armed = chord.signature = false;
  }
  if (!down && !partner) chord.ultimate = false;
}
