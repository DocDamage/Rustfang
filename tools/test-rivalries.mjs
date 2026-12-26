// Exercise both sides of every pairing, without depending on bot tactics or frame timing.
import assert from 'node:assert/strict';
import { rivalryBias } from '../src/ai/mood.js';
import { exchange, RIVALRIES, TRIGGERS } from '../src/ai/rivalry-lines.js';
import { watchRivalries } from '../src/combat/rivalries.js';
import { createEvents } from '../src/core/events.js';
import { gesturePose } from '../src/robots/gestures.js';
import { createPose } from '../src/robots/pose.js';

const fighter = (id) => ({
  def: { id, armor: 100 }, armor: 100, alive: true, state: 'ok', body: { x: 0, y: 0, z: 0 },
  marks: {}, gasp: { on: false }, credit: {}, combo: { hits: 0 }, grab: {}, hold: {}, sign: {},
});

function fixture(id, other) {
  const a = fighter(id);
  const b = fighter(other);
  const events = createEvents();
  const world = { events, fighters: [a, b], time: 0, bout: { winner: a } };
  const lines = [];
  events.on('rivalry', (line) => { lines.push(line); });
  watchRivalries(world);
  watchRivalries(world);
  events.emit('bout', world.bout);
  events.emit('fight', world.bout);
  return { a, b, world, lines };
}

function testTriggers(id, other) {
  const { a, b, world, lines } = fixture(id, other);
  assert.deepEqual(lines.map((line) => line.by), [a, b]);
  const say = (type, value, seconds = 20) => {
    world.time += seconds;
    world.events.emit(type, value);
  };
  const hit = { attacker: a, target: b };
  const pair = { by: a, target: b };
  say('hit', hit);
  say('hit', { attacker: b, target: a });
  assert.equal(lines.length, 3);
  say('hit', { ...hit, open: true });
  say('taunt', a);
  say('taunt', a, 0);
  say('taunt', a, 5);
  assert.equal(lines.length, 5);
  say('taunt', a);
  assert.equal(lines.length, 6);
  say('super', b);
  say('ultimate', pair);
  say('armorLost', { ...pair, damage: 5 }, 0.2);
  say('ultEnd', pair, 0.3);
  assert.equal(lines.at(-1).kind, 'ultimate');
  say('ultimate', pair);
  say('ultEnd', pair, 1);
  assert.equal(lines.at(-1).kind, 'miss');
  say('armorLost', { ...pair, damage: 86 });
  b.credit.by = a;
  say('gasp', b);
  say('finish', pair);
  say('hit', { ...hit, quiet: true });
  say('clashEnd', pair, 0);
  say('lastBlow', pair);
  assert.deepEqual(new Set(lines.map((line) => line.kind)), new Set(TRIGGERS));
  for (const e of lines) {
    const source = exchange(e.by.def.id, e.target.def.id)[e.kind];
    assert.equal(e.id, source.id);
    assert.equal(e.cue, source.cue);
    assert.equal(e.line, source.line);
  }
  const end = lines.length;
  say('boutOver', world.bout);
  say('taunt', b);
  assert.equal(lines.length, end);
  say('bout', world.bout);
  assert.equal(lines.length, end + 2);
}

function testSafety(id, other) {
  const { a, b, world } = fixture(id, other);
  const brain = { f: a, mood: {} };
  const bias = () => rivalryBias(brain, b, world);
  assert.ok(bias() > 0 && bias() <= 7);
  for (const [item, key, value] of [[brain.mood, 'resting', true], [brain, 'errand', {}], [a, 'swims', true],
    [a.gasp, 'on', true], [b.gasp, 'on', true], [a, 'armor', 40], [b, 'swims', true], [a, 'state', 'held']]) {
    const old = item[key];
    item[key] = value;
    assert.equal(bias(), 0);
    item[key] = old;
  }
  world.sinking = { isSafe: () => false, soon: () => false };
  assert.equal(bias(), 0);
  world.sinking = { isSafe: () => true, soon: () => true };
  assert.equal(bias(), 0);
}

const ids = new Set();
const poses = new Set();
assert.equal(RIVALRIES.length, 6);
for (const { a, b, cue } of RIVALRIES) {
  const out = createPose();
  const f = fighter(a);
  f.marks.rival = { at: 0, cue };
  const style = { base: { GUARD: createPose() } };
  assert.ok(gesturePose(out, { speed: 0, now: 0.5 }, f, style) > 0);
  assert.ok(out.every(Number.isFinite));
  assert.equal(gesturePose(out, { speed: 0, now: 2 }, f, style), 0);
  poses.add(out.toString());
  for (const [from, to] of [[a, b], [b, a]]) {
    for (const trigger of TRIGGERS) {
      const source = exchange(from, to)[trigger];
      assert.equal(source.speaker, from);
      assert.equal(source.target, to);
      assert.equal(source.kind, trigger);
      assert.ok(source.line?.trim() && source.cue === cue && source.cooldown > 0);
      assert.ok(!ids.has(source.id));
      ids.add(source.id);
    }
    testTriggers(from, to);
    testSafety(from, to);
  }
}
assert.equal(poses.size, RIVALRIES.length);
const { a, b, world, lines } = fixture('gallows', 'skidrift');
world.events.emit('hit', { attacker: a, target: b });
world.events.emit('taunt', a);
world.events.emit('lastBlow', { target: b });
assert.equal(lines.length, 0);
assert.equal(rivalryBias({ f: a, mood: {} }, b, world), 0);
console.log('Rivalries passed for', poses.size, 'pairs and', ids.size, 'lines');
