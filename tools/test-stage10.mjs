import assert from 'node:assert/strict';
import { createCrew } from '../src/ai/crew.js';
import { brawl } from '../src/ai/fists.js';
import { react } from '../src/ai/reflex.js';
import { QUALITY } from '../src/config/look.js';
import { ACT, createCommand } from '../src/core/input/actions.js';
import { PAD, rebindPad } from '../src/core/input/bindings.js';
import { mapPad } from '../src/core/input/map-pad.js';
import { loadOptions, resetOptions, saveOptions } from '../src/core/input/options.js';
import { createPadReader } from '../src/core/input/pad.js';
import { createLoop } from '../src/core/loop.js';
import { adjustQuality, resetQuality, pixelRatio } from '../src/render/quality.js';
import { describe } from '../src/ui/button-icon.js';
import { warned } from '../src/ui/cue.js';
import { faceOff } from './duel.mjs';

// Repeated threats from the same rival must get separate decisions, with real reaction delays.
{
  const { a, b, world } = faceOff(17, undefined, 4);
  const [brain] = createCrew(world, [a], 1).brains;
  a.form = b.form = 'robot';
  brain.target = b;
  a.signed = ''; // Isolate shield decisions from a defensive signature part.
  world.rng.next = () => 0.2;
  world.rng.range = (low) => low;
  Object.assign(b.attack, { move: {}, target: a, phase: 'startup', startedAt: 0 });
  for (const start of [0, 1]) {
    world.time = b.attack.startedAt = start;
    assert.equal(react(brain, world), false);
    world.time += 0.4;
    assert(react(brain, world));
    assert(brain.hands.taps & ACT.shield);
    assert(!react(brain, world));
    brain.hands.taps = 0;
  }
  b.attack.phase = 'recovery';
  assert(!react(brain, world));
  assert.equal(brain.seen, null);
  brain.restUntil = 5;
  brawl(brain, world, b);
  assert.equal(brain.string, '');
  world.time += 0.2;
  brawl(brain, world, b);
  assert.equal(brain.string, 'LH');
  b.evade.parryUntil = world.time + 0.15;
  brawl(brain, world, b);
  assert.equal(brain.string, '');
  b.attack.phase = 'active';
  world.fighters.splice(1, 0, { alive: false });
  world.show = { mode: 'Team battle' };
  assert(!react(brain, world));
  assert.equal(brain.seen, null);
  world.fighters.splice(1, 1);
  world.show = null;
  Object.assign(b.super, { wind: 0.3, on: 'mach_madness' });
  assert.equal(warned(a, world), null);
  b.super.on = 'redline_dive';
  b.super.x = a.body.x;
  b.super.z = a.body.z;
  assert.match(warned(a, world).text, /LOOK UP/);
}

// Use real saved preferences and physical button indices, including a remapped southpaw layout.
{
  const store = new Map();
  Object.defineProperty(globalThis, 'localStorage', { value: {
    getItem: (key) => store.get(key), setItem: (key, value) => store.set(key, value),
  } });
  const prefs = loadOptions();
  Object.assign(prefs, { holdUltimate: true, southpaw: true, triggerPress: 0.2, reducedMotion: true });
  rebindPad(prefs.pad, 'both', 'super', PAD.LB);
  saveOptions(prefs);
  const options = loadOptions();
  assert(options.reducedMotion && options.holdUltimate);
  assert.equal(options.triggerPress, 0.2);
  const input = { device: 'pad', padType: 'xbox', options };
  assert.equal(describe(input, 'robot', 'ultimate').text, 'Hold RB');
  let chord = { signs: true };
  const pad = { buttons: 0, values: new Float32Array(16) };
  function poll(...presses) {
    pad.previous = pad.buttons;
    pad.buttons = presses.reduce((bits, index) => bits | (1 << index), 0);
    const cmd = createCommand();
    mapPad(pad, options, 'robot', chord, cmd, 1 / 60);
    return cmd.pressed;
  }
  poll(PAD.RB);
  assert(poll() & ACT.super);
  poll(PAD.RB);
  for (let i = 0; i < 29; i++) assert(!(poll(PAD.RB) & ACT.ultimate));
  assert(poll(PAD.RB) & ACT.ultimate);
  assert(!(poll(PAD.RB) & ACT.ultimate));
  assert(!(poll() & ACT.super));
  assert(poll(PAD.RT, PAD.RB) & ACT.signature);
  for (let i = 0; i < 35; i++) assert(!(poll(PAD.RB) & ACT.ultimate));
  assert(!(poll() & ACT.super));
  assert(poll(PAD.L3, PAD.RB) & ACT.ultimate);
  assert(!(poll() & (ACT.super | ACT.turnAround)));

  poll(PAD.RB);
  chord = {}; // A pause or a controller change cancels any pending release.
  assert(!(poll() & ACT.super));
  options.holdUltimate = false;
  for (let i = 0; i < 48; i++) assert(!(poll(PAD.RB) & ACT.ultimate));
  assert(poll() & ACT.super);

  let pads = [{ id: 'Xbox', mapping: 'standard', index: 0, axes: [0, 0], connected: true,
    buttons: Array.from({ length: 16 }, () => ({ value: 0 })) }];
  Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => pads } });
  const reader = createPadReader();
  reader.poll(options); // A newly connected pad must first return to neutral.
  pads[0].buttons[PAD.RT].value = 0.23;
  reader.poll(options);
  assert.equal(reader.buttons, 1 << PAD.RT);
  pads = [{ ...pads[0], id: 'DualSense', axes: [0.39, 0], buttons: [] }];
  reader.poll({ ...options, deadzone: 0.4 });
  assert.equal(reader.calibration.leftInner, 0.4);
  assert.equal(reader.neutral, false);
  assert(reader.takeLost() && !reader.takeLost());
  assert.equal(reader.values[PAD.RT], 0);
  assert(!reader.rawActive);
  pads = [];
  reader.poll(options);
  assert(reader.takeLost() && !reader.connected);
  resetOptions(options);
  assert(!options.holdUltimate && !options.reducedMotion && options.triggerPress === 0.35);
}

// A slow upgrade cannot thrash render targets. An intentional frame cap must not look like a struggling GPU.
{
  const q = {};
  resetQuality(q, {});
  assert.equal(pixelRatio(2, {quality:'medium',resolution:1}, 1), 1);
  assert.equal(pixelRatio(2, {quality:'medium',resolution:.75}, 1), .75);
  assert.equal(pixelRatio(0, {quality:'high',resolution:1.5}, 2), 2);
  assert.deepEqual(QUALITY.steps.map((_,i)=>pixelRatio(i,{quality:'auto'},1)), [1,1,.85,.65]);
  const feed = (fps, ticks, options = {}) => {
    for (let i = 0; i < ticks; i++) adjustQuality(q, options, fps);
  };
  feed(30, 4, { cap: 30 });
  feed(23, 4, { quality: 'high' });
  assert.equal(q.step, 0);
  feed(53, QUALITY.dropAfter);
  assert.equal(q.step, 1);
  feed(60, QUALITY.raiseAfter);
  assert.equal(q.step, 0);
  feed(40, QUALITY.dropAfter);
  feed(60, QUALITY.raiseAfter);
  assert.equal(q.step, 1);
  feed(60, QUALITY.raiseAfter);
  assert.equal(q.step, 0);

  let frame;
  globalThis.requestAnimationFrame = (fn) => { frame = fn; };
  const loop = createLoop({ before() {}, tick() {}, draw() {} });
  const seen = [];
  loop.onSecond = (fps) => seen.push(fps);
  loop.start();
  let time = performance.now();
  for (let i = 0; i < 48; i++) frame(time += i % 2 ? 100 : 16);
  assert(seen.length >= 2 && seen.every((fps) => fps < 25));
}
console.log('Repeated threats, guard reads, HUD warnings, pad controls, preferences and adaptive quality passed.');
