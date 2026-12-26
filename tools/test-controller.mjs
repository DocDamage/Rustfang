import assert from 'node:assert/strict';
import { createPadReader, shapeStick } from '../src/core/input/pad.js';
import { cleanCalibration } from '../src/core/input/calibration.js';
import { ACT, createCommand } from '../src/core/input/actions.js';
import { defaultPadBindings, mergePadBindings, PRESETS, presetBindings, rebindPad }
  from '../src/core/input/bindings.js';
import { mergeContexts, rebindContext } from '../src/core/input/context-bindings.js';
import { createWeaponWheel, updateWeaponWheel } from '../src/core/input/weapon-wheel.js';
import { createMenuInput, mapMenu } from '../src/core/input/map-menu.js';
import { mapPad } from '../src/core/input/map-pad.js';
import { createRumble } from '../src/effects/rumble.js';

const button = (value = 0) => ({ value, pressed: value >= 0.5 });
const mock = (id = 'Xbox Controller', mapping = 'standard', index = 0) => ({
  id, mapping, index, connected: true, buttons: Array.from({ length: 17 }, () => button()),
  axes: [0, 0, 0, 0],
});
const config = { pad: defaultPadBindings(), calibrations: {} };
const one = mock();
let devices = [one];
const reader = createPadReader(() => devices);
reader.poll(config);
assert.equal(reader.connected, true);
assert.equal(reader.mapped, true);
one.buttons[7] = button(0.4);
reader.poll(config);
assert(reader.buttons & (1 << 7));
assert(reader.values[7] > 0.3 && reader.values[7] < 0.4);
one.buttons[7] = button(0.3);
reader.poll(config);
assert(reader.buttons & (1 << 7), 'trigger hysteresis');
one.buttons[7] = button(0.1);
reader.poll(config);
assert.equal(reader.buttons, 0);
one.buttons[0] = button(1);
reader.poll(config);
assert.equal(reader.buttons, 1);
reader.suppress();
reader.poll(config);
assert.equal(reader.buttons, 0, 'held button suppressed through transition');
one.buttons[0] = button();
reader.poll(config);
one.buttons[0] = button(1);
reader.poll(config);
assert.equal(reader.buttons, 1);
reader.poll(config, false);
assert.equal(reader.buttons, 0);
reader.poll(config);
assert.equal(reader.buttons, 0, 'held on refocus is not a press');
one.buttons[0] = button();
one.buttons[7] = button();
reader.poll(config);
one.buttons[0] = button(1);
reader.poll(config);
assert.equal(reader.buttons, 1);

const two = mock('DualSense', 'standard', 1);
two.buttons[0] = button(1);
devices = [two];
reader.poll(config);
assert.equal(reader.type, 'playstation');
assert.equal(reader.takeLost(), true);
assert.equal(reader.takeLost(), false);
assert.equal(reader.buttons, 0, 'no inherited press on replacement');
two.buttons[0] = button();
reader.poll(config);
reader.poll(config);
two.buttons[0] = button(1);
reader.poll(config);
assert.equal(reader.buttons, 1);

const custom = mock('Generic USB', '', 2);
devices = [custom];
reader.poll(config);
assert.equal(reader.mapped, false);
reader.calibration.enabled = true;
reader.calibration.buttons[0] = 3;
reader.poll(config);
custom.buttons[3] = button(1);
reader.poll(config);
assert.equal(reader.buttons & 1, 1, 'custom physical mapping');
assert.equal(reader.calibration.buttons[0], 3);
devices = [];
reader.poll(config);
assert.equal(reader.connected, false);
assert.equal(reader.buttons, 0);

const stick = { x: 0, y: 0 };
shapeStick(0.1, 0.1, 1, stick);
assert.deepEqual(stick, { x: 0, y: 0 });
shapeStick(1, -1, 1, stick);
assert(Math.abs(Math.hypot(stick.x, stick.y) - 1) < 0.0001);
shapeStick(NaN, NaN, 1, stick);
assert.deepEqual(stick, { x: 0, y: 0 });
const safe = cleanCalibration({ leftInner: 90, rightCurve: -5, triggerRelease: 0.9, triggerPress: 0.1 });
assert.equal(safe.leftInner, 0.4);
assert.equal(safe.rightCurve, 0.4);
assert(safe.triggerRelease < safe.triggerPress);

for (const preset of PRESETS) {
  const layout = presetBindings(preset);
  assert.deepEqual(mergePadBindings(layout), layout, preset);
  for (const form of ['car', 'robot']) {
    const all = [...Object.values(layout.both), ...Object.values(layout[form])];
    assert.equal(new Set(all).size, all.length, preset + ' unique buttons');
  }
}
const bindings = defaultPadBindings();
rebindPad(bindings, 'car', 'gun', 5);
for (const form of ['car', 'robot']) {
  const all = [...Object.values(bindings.both), ...Object.values(bindings[form])];
  assert.equal(new Set(all).size, all.length);
}
assert.deepEqual(mergePadBindings(bindings), bindings);
const contexts = mergeContexts(null);
assert.equal(rebindContext(contexts, 'garage', 'flip', 0), false);
assert.equal(rebindContext(contexts, 'editor', 'grab', 3), true);
assert.equal(contexts.editor.remove, 0);
assert.deepEqual(mergeContexts(contexts), contexts);

const wheel = createWeaponWheel();
const cmd = createCommand();
cmd.held = cmd.pressed = ACT.weaponNext;
updateWeaponWheel(wheel, cmd, { x: 0, y: 0 }, 0.1, true);
assert.equal(cmd.pressed, 0);
cmd.held = 0;
updateWeaponWheel(wheel, cmd, { x: 0, y: 0 }, 0.1, true);
assert.equal(cmd.pressed, ACT.weaponNext);
cmd.held = cmd.pressed = ACT.weaponNext;
updateWeaponWheel(wheel, cmd, { x: 0, y: 1 }, 0.4, true);
assert.equal(wheel.open, true);
cmd.held = 0;
updateWeaponWheel(wheel, cmd, { x: 0, y: 0 }, 0.1, true);
assert.equal(cmd.pressed, ACT.slot1);
assert.equal(wheel.open, false);

const menu = createMenuInput();
const fakeKeys = { down: new Set(), pressed: new Set() };
const fakePad = { type: 'nintendo', buttons: 2, previous: 0, left: stick, values: new Float32Array(32) };
mapMenu(menu, fakePad, fakeKeys, 0.016, { menuNintendo: true });
assert.equal(menu.confirm, true);
assert.equal(menu.back, false);
const chord = { ultimate: false };
const mapped = createCommand();
fakePad.buttons = (1 << 10) | (1 << 11);
mapPad(fakePad, config, 'robot', chord, mapped);
assert(mapped.pressed & ACT.ultimate);
assert(!(mapped.pressed & ACT.super));

const played = [];
const actuator = { effects: ['trigger-rumble'], playEffect: (type, effect) => played.push({ type, effect }),
  reset: () => played.push('reset') };
const fakeInput = { pad: { device: { vibrationActuator: actuator } }, device: 'pad',
  options: { rumble: true, rumbleIntensity: 0.5, triggerRumble: true } };
const rumble = createRumble(fakeInput);
rumble.hit('gun');
rumble.hit('heavy');
rumble.update(0.016, 'boost');
assert.equal(played[0].type, 'trigger-rumble');
assert(played[0].effect.strongMagnitude > 0.3 && played[0].effect.strongMagnitude <= 0.5);
rumble.stop();
assert.equal(played.at(-1), 'reset');
console.log('Controller calibration, safety, profiles, rebinding, wheel, chords, menu and rumble: PASS');

// Frame-to-tick latching, context transitions, and focus handling with a minimal event environment.
const { createInput } = await import('../src/core/input/input.js');
const handlers = new Map();
globalThis.addEventListener = (name, fn) => handlers.set(name, fn);
globalThis.document = { visibilityState: 'visible', hasFocus: () => true, addEventListener() {} };
const live = mock();
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [live] }, configurable: true });
const input = createInput({ addEventListener() {} }, { pad: defaultPadBindings(), calibrations: {} });
input.poll('car', 0.016);
live.buttons[5] = button(1);
input.poll('car', 0.016);
assert(input.beginTick().pressed & ACT.transform);
assert.equal(input.beginTick().pressed, 0);
live.buttons[5] = button();
live.buttons[2] = button(1);
input.poll('car', 0.016);
assert(input.beginTick().pressed & ACT.gun);
input.poll('robot', 0.016);
assert.equal(input.beginTick().pressed & ACT.light, 0);
assert.equal(input.command.held & ACT.light, 0);
live.buttons[2] = button();
input.poll('robot', 0.016);
live.buttons[2] = button(1);
input.poll('robot', 0.016);
assert(input.beginTick().pressed & ACT.light);
handlers.get('blur')();
document.visibilityState = 'hidden';
input.poll('robot', 0.016);
assert.equal(input.beginTick().held, 0);
console.log('Frame-to-tick input latching and context transition: PASS');
