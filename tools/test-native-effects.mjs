import assert from 'node:assert/strict';
import { createNativeEffects } from '../src/core/input/native-effects.js';
import { createWheelForce } from '../src/core/input/wheel-force.js';

const fighter = { form: 'car', alive: true, armor: 100, def: { armor: 100 }, car: { slip: 0 },
  marks: { crash: -1000 }, body: { vx: 30, vz: 0, grounded: true } };
const wheel = createWheelForce();
let effect = wheel.update(fighter, 1, 'wheel', 1, .016);
assert(effect.torque < 0 && effect.torque >= -.30);
assert(effect.spring > 0 && effect.spring <= .30);
for (let i = 0; i < 100; i++) {
  effect = wheel.update(fighter, i % 2 ? -100 : 100, 'wheel', 100, .001);
  assert(Math.abs(effect.torque) <= .30);
}
wheel.reset();
const calls = [];
const device = { index: 1, native: true, forceFeedback: true, speaker: true,
  setContext: (...args) => calls.push(['context', ...args]),
  setForce: (...args) => calls.push(['force', ...args]),
  playCue: (...args) => calls.push(['speaker', ...args]),
  stopSpeaker: () => calls.push(['speakerStop']),
  stopEffects: () => calls.push(['stop']) };
const input = { device: 'pad', pad: { device, calibration: { deviceMode: 'wheel' }, left: { x: .5 } },
  options: { wheelFeedback: true, wheelStrength: .5, controllerSpeaker: true, speakerVolume: 1 } };
const native = createNativeEffects();
native.update(input, fighter, 'playing', .1);
assert(calls.some(([n, c]) => n === 'context' && c === 0));
assert(calls.some(([n, t]) => n === 'force' && t < 0));
input.nativeCue('perfect');
input.nativeCue('not-a-cue');
assert.deepEqual(calls.filter(([n]) => n === 'speaker'), [['speaker', 'perfect', .25]]);
fighter.armor = 20;
native.update(input, fighter, 'playing', .1);
assert(calls.some(([n, c]) => n === 'speaker' && c === 'low'));
native.update(input, fighter, 'paused', .1);
assert(calls.some(([n, t, s]) => n === 'force' && t === 0 && s === 0));
assert(calls.some(([n]) => n === 'speakerStop'));
assert.equal(input.nativeCue, null);
input.pad.device = null;
native.update(input, fighter, 'playing', .1);
assert(calls.some(([n]) => n === 'stop'));
console.log('Native game cue dispatch, force torque caps, pause, disconnect and action contexts: PASS');
