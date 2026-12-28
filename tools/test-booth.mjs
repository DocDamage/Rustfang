// Stage 7 regressions. No browser, network or player saves. Run with node tools/test-booth.mjs.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { FIGHTERS, FIGHTER_IDS } from '../src/config/fighters.js';
import { executionOf, EXECUTIONS } from '../src/config/finish.js';
import { bookOf } from '../src/combat/combo-book.js';
import { combosOf } from '../src/ui/move-data.js';
import { KEY_BINDINGS, MOVE_KEYS, PAD_BINDINGS, rebindPad } from '../src/core/input/bindings.js';
import { bindKey, KEYS } from '../src/core/input/keys.js';
import { loadOptions, saveOptions, resetOptions } from '../src/core/input/options.js';
import { shapeStick } from '../src/core/input/pad.js';
import { tickReturns } from '../src/core/comeback.js';
import { createEvents } from '../src/core/events.js';
import { createProfile, watchAwards } from '../src/core/profile.js';
import { addFighter, createWorld } from '../src/core/sim.js';
import { cityPlan } from '../src/core/places.js';
import { startBout } from '../src/core/line-up.js';
import { createRounds } from '../src/core/rounds.js';

const saves = new Map();
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem: (key) => saves.get(key) ?? null, setItem: (key, value) => saves.set(key, value),
} });
const prefs = loadOptions();
const forward = KEYS.find((k) => k.id === 'up');
assert.match(bindKey(forward, 'KeyA'), /Already assigned/);
assert.equal(bindKey(forward, 'KeyY'), '');
assert.equal(KEY_BINDINGS.car.throttle, 'KeyY');
assert.ok(KEYS.every((k) => k.name));
rebindPad(prefs.pad, 'both', 'super', PAD_BINDINGS.car.gun);
prefs.hud.radar = 1.5;
Object.assign(prefs, { quality: 'medium', cap: 30, deadzone: 0.23, flashes: false, holdMash: true, shake: 0,
  highContrast: true, motion: 'reduced', textScale: 2 });
saveOptions(prefs);
assert.deepEqual(loadOptions(), prefs);
assert.equal(MOVE_KEYS.up, 'KeyY');
assert.equal(shapeStick(0.2, 0, 1, {}, prefs.deadzone).x, 0);
resetOptions(prefs);
assert.equal(MOVE_KEYS.up, 'KeyW');
assert.equal(loadOptions().hud.radar, 1);
assert.deepEqual(loadOptions().pad, PAD_BINDINGS);
for (const id of FIGHTER_IDS) {
  assert.ok(existsSync(new URL('../assets/covers/' + id + '.webp', import.meta.url)));
  const trials = combosOf(id, bookOf({ def: FIGHTERS[id] }));
  assert.ok(trials.length > 0 && trials.every((t) => t.steps.length > 0 && t.name));
  assert.notDeepEqual(executionOf({ def: FIGHTERS[id], badges: { finish: true } }), EXECUTIONS[id]);
}

const world = createWorld(113);
const hero = addFighter(world, 'hellblock');
const profile = createProfile();
assert.equal(profile.storyCleared, false);
const awards = createEvents();
watchAwards({ ...world, events: awards, get bout() { return world.bout; } }, profile);
const rivals = FIGHTER_IDS.slice(1, 4);
const place = cityPlan();
place.sinkOff = true;
startBout(world, place, rivals, 1);
assert.equal(world.sinking, null);
const victim = world.fighters[1];
const weapon = {};
awards.emit('torn', { what: 'arm', item: weapon, target: victim });
awards.emit('hit', { attacker: hero, target: hero, weapon });
assert.equal(profile.horn, false);
awards.emit('hit', { attacker: hero, target: victim, weapon });
assert.equal(profile.horn, true);
awards.emit('towerFell', { by: victim, crushed: world.fighters });
assert.equal(profile.crown, false);
awards.emit('towerFell', { by: hero, crushed: world.fighters });
assert.equal(profile.crown, true);
world.bout.order = world.fighters.slice(1);
awards.emit('boutOver', world.bout);
const restored = createProfile();
assert.equal(restored.records.hellblock.wins, 1);
assert.equal(restored.records.sawtooth.wins, 0);
restored.records.hellblock.paint = true;
const stock = { paint: { main: 'tar' } };
assert.equal(restored.equip('hellblock', stock).paint.main, 'wine');
assert.equal(stock.paint.main, 'tar');

const city = cityPlan();
city.endless = true;
startBout(world, city, rivals, 1);
world.bout.phase = 'fight';
const rival = world.fighters[1];
rival.lives = 1;
world.events.emit('killed', { target: rival, by: hero });
assert.ok(rival.lives > 0);
rival.alive = false;
world.time = rival.backAt;
tickReturns(world);
assert.ok(rival.alive && rival.body.y > 0);
const counts = () => [world.colliders.list, world.zones, world.colliders.curves, world.perches.bars,
  world.perches.ropes, world.ruin.hulls.list, [...world.ruin.sections.byGroup],
  world.ruin.towers.filter((t) => t.phase === 'stand'),
  world.pickups.filter((p) => Number.isFinite(p.wait))].map((a) => a.length);
const original = counts();
const sea = world.sinking;
let cycles = 0;
let peak = 0;
for (let i = 0; i < 10000 && cycles < 2; i++) {
  sea.tick(0.5);
  peak = Math.max(peak, sea.lost);
  if (peak && !sea.lost) {
    assert.equal(peak, sea.blocks.length - 1);
    assert.ok(sea.blocks.every((b) => b.state === 'up' && b.drop === 0));
    assert.deepEqual(counts(), original);
    assert.ok(world.colliders.list.every((s, index) => s.index === index));
    cycles++;
    peak = 0;
  }
}
assert.equal(cycles, 2);

const arenas = { current: city.name, names: () => [city.name], modes: () => [], plan: () => ({}), go() {} };
const match = { world, player: hero, choose() {}, fight(plan, level, count) {
  assert.equal(plan.sinkOff, true);
  assert.equal(level, 2);
  assert.equal(count, 2);
} };
const rounds = createRounds(match, arenas);
Object.assign(rounds, { level: 2, fighter: 'skidrift', sinking: false, bots: 2 });
await rounds.fight();
const saved = createRounds(match, arenas);
assert.deepEqual([saved.level, saved.fighter, saved.sinking, saved.bots], [2, 'skidrift', false, 2]);
console.log('Booth passed: bindings, storage, twelve issues, trials, awards, setup and two full Endless cycles.');
