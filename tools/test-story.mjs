import assert from 'node:assert/strict';
import { FIGHTERS, GUESTS, FIGHTER_IDS } from '../src/config/fighters.js';
import { WISHES } from '../src/story/wishes.js';
import { TILL, pattern } from '../src/story/till.js';
import { SECRET, faceBoss, leaveBoss } from '../src/story/encounter.js';
import { pattern as prism } from '../src/story/prismwrit.js';
import { pattern as tithe } from '../src/story/iron-tithe.js';
import { eligible, itinerary, ordinary, selection, tickets } from '../src/story/progress.js';
import { prologue, turnPage, epilogue } from '../src/story/script.js';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';
import { createProfile } from '../src/core/profile.js';
import { arenaPlan } from '../src/core/places.js';
import { startBout } from '../src/core/line-up.js';
import { createCommand, ACT } from '../src/core/input/actions.js';
import { createCrew } from '../src/ai/crew.js';
import { EMPTY_YARD } from '../src/arena/plaza.js';
import { deliver } from '../src/combat/hits.js';
import { existsSync } from 'node:fs';

const disk = new Map();
globalThis.localStorage = { getItem: (k) => disk.get(k), setItem: (k, v) => disk.set(k, v) };
const profile = createProfile();
assert.equal(selection(profile).length, 20 + GUESTS.length);
assert.equal(ordinary.length, 20);
assert.equal(FIGHTERS.till.topSpeed, 40 / 3.6);
assert(!eligible('iron-tithe', profile));
profile.wonAt.push('Colosseum', 'Empty yard', 'City');
profile.storyCleared = true;
profile.records.hellblock.ending = 'Wish granted';
assert(eligible('iron-tithe', profile));
profile.secrets.push('iron-tithe');
assert(!eligible('prismwrit', profile));
profile.records.sawtooth.ending = 'Wish granted';
assert(eligible('prismwrit', profile));
profile.secrets.push('prismwrit');
profile.keep();
assert.equal(selection(createProfile()).length, 23 + GUESTS.length);
const world = createWorld();
const hero = addFighter(world, 'hellblock');
const commands = [createCommand(), createCommand()];
const tick = (n = 1) => { for (let j = 0; j < n; j++) stepWorld(world, commands); };
const save = tickets(profile);
const launch = (id, rival, spec, logic, from, record) => {
  const place = arenaPlan(EMPTY_YARD);
  const base = place.colliders.list.length;
  hero.def = FIGHTERS[id];
  startBout(world, place, [rival], 0);
  world.bout.story = { boss: true, rival };
  for (const f of world.fighters) f.lives = 1;
  const e = faceBoss(world, spec, logic, from, record);
  world.bout.phase = 'fight';
  return { e, base };
};
for (const id of FIGHTER_IDS) {
  const rivals = itinerary(id);
  assert.equal(new Set(rivals).size, 5);
  assert(rivals.every((f) => f !== id && ordinary.includes(f)));
  assert(WISHES[id][0] && WISHES[id][1]);
  const run = { id, boss: '', phase: 0, match: 5, parts: {}, attempts: 0 };
  const scenes = [...prologue(run, 'till'), ...epilogue(id), ...[1, 2, 3].flatMap(turnPage)];
  for (const { src, words } of scenes) {
    assert(words && existsSync(new URL('../' + src, import.meta.url)), src);
  }
  const { e, base } = launch(id, 'till', TILL, pattern, 0, (phase) => {
    run.phase = phase;
    save.store(run);
  });
  for (let phase = 0; phase < 4; phase++) {
    assert.equal(e.phase, phase);
    assert.equal(tickets(profile).runs[id].phase, phase);
    assert(!e.boss.gasp.on);
    tick(45);
    assert(Number.isFinite(e.boss.body.x));
    assert.equal(e.boss.form, 'robot');
    for (let j = 0; j < [2, 3, 3, 1][phase]; j++) {
      assert.equal(e.phase, phase);
      deliver(world, hero, e.boss, { damage: 9999, exact: true, knock: [0, 0], stop: 0 }, 0, 1);
      assert.equal(e.boss.armor, e.gate ?? e.floor);
      tick();
    }
  }
  assert.equal(world.bout.winner, hero);
  leaveBoss(world);
  assert.equal(world.colliders.list.length, base);
  save.clear(run);
  assert(!tickets(profile).runs[id]);
}

for (const [name, logic] of [['iron-tithe', tithe], ['prismwrit', prism], ['till', pattern]]) {
  const spec = SECRET[name] ?? TILL;
  for (const [i, fraction] of spec.thresholds.entries()) {
    const { e, base } = launch('sawtooth', name, spec, logic, i, () => {});
    assert.equal(e.boss.armor, Math.round(spec.armor * fraction));
    const crew = createCrew(world, [e.boss], 1);
    const initial = e.boss.armor;
    for (let j = 0; j < 420; j++) {
      crew.think();
      stepWorld(world, [commands[0], ...crew.commands]);
      assert(Number.isFinite(e.boss.body.z));
      assert(e.boss.armor <= initial, 'A boss cannot collect repairs.');
    }
    leaveBoss(world);
    assert.equal(world.colliders.list.length, base);
  }
}

// Approach the open gate with a stock vehicle. No direct placement on the ramp or deck.
const { e } = launch('hellblock', 'till', TILL, pattern, 1, () => {});
commands[0].throttle = 1;
commands[0].held = ACT.gun;
let height = 0;
for (let j = 0; j < 170; j++) {
  tick();
  height = Math.max(height, hero.body.y);
}
assert(height >= 5.8, 'A stock car must reach the wheel');
assert(e.boss.armor < Math.round(TILL.armor * 0.76), 'A stock car can hit a light on the way up');
// Throw the first spent cabin, then confirm its platform is gone and damage reaches the next light.
const ride = launch('hellblock', 'till', TILL, pattern, 1, () => {}).e;
ride.boss.suffer(999, hero);
tick();
const post = ride.state.posts[0];
hero.form = 'robot';
hero.flip.p = 1;
Object.assign(hero.body, { x: post.cx, z: post.cz, y: post.maxY, vx: 0, vy: 0, vz: 0 });
Object.assign(commands[0], { throttle: 0, held: 0, pressed: ACT.grab });
const before = ride.boss.armor;
tick();
commands[0].pressed = 0;
assert(ride.state.toss && post.maxY < 0);
tick(45);
assert.equal(ride.state.toss, null);
assert.equal(ride.boss.armor, before - 42);
console.log('Passed 22 story routes, all phase gates, 10 boss checkpoints and stock ramp traversal.');
