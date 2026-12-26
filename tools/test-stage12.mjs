import assert from 'node:assert/strict';
import { createCrew } from '../src/ai/crew.js';
import { GRAND_PRIX, venue } from '../src/arena/venues.js';
import { findVictim, pressFinisher } from '../src/combat/finisher.js';
import { findFoe, pressGrab, tickGrab } from '../src/combat/grab.js';
import { hurl } from '../src/combat/held.js';
import { deliver } from '../src/combat/hits.js';
import { cadence, inertia, ramLoad, repairFrame } from '../src/combat/weight.js';
import { ENCORES, routeFor } from '../src/config/encores.js';
import { ALL_IDS } from '../src/config/fighters.js';
import { applyForm, chooseRule } from '../src/core/form-rules.js';
import { ACT, createCommand } from '../src/core/input/actions.js';
import { tickReturns } from '../src/core/comeback.js';
import { PAD_BINDINGS } from '../src/core/input/bindings.js';
import { mapPad } from '../src/core/input/map-pad.js';
import { mapKeys } from '../src/core/input/map-keys.js';
import { startBout } from '../src/core/line-up.js';
import { addFighter, createWorld, placeFighter, stepWorld } from '../src/core/sim.js';
import { tuneImpacts } from '../src/effects/intensity.js';
import { addBox } from '../src/physics/colliders.js';
import { finishPose } from '../src/robots/animate-finish.js';
import { createPose } from '../src/robots/pose.js';
import { sampleKey, STRIKE_KEYS } from '../src/robots/weight-poses.js';
import { createDemo } from '../src/showroom/demo.js';
import { library } from '../src/showroom/library.js';
import { loadLook } from '../src/vehicles/roster.js';
import { faceOff } from './duel.mjs';
import { blockPlan } from './fixtures/block.mjs';

function arena(rule = 'robot') {
  const { world, a, b } = faceOff(83, undefined, 3);
  world.bout.rule = rule;
  for (const f of world.fighters) applyForm(f, world.bout);
  world.props.clear({ x0: -8, x1: 8, z0: -10, z1: 12 });
  return { world, a, b };
}
const press = (action) => ({ ...createCommand(), pressed: ACT[action], held: ACT[action] });

{
  const { a, b, world } = arena();
  const move = { heavy: true };
  const before = cadence(b, move, 'recovery');
  const fresh = inertia(b);
  let count = 0;
  world.events.on('buckled', () => count++);
  for (const [tier, share] of [[1, 0.6], [2, 0.36], [3, 0.16]]) {
    b.armor = b.def.armor * share;
    deliver(world, a, b, { damage: 1, knock: [4, 0], exact: true, stop: 0.15 }, -1, 0);
    assert.equal(b.loss.frame, tier);
    assert.equal(b.loss.bent, 1);
    assert.equal(a.hitstop, 0);
    assert.equal(b.hitstop, 0);
  }
  assert.equal(count, 3);
  b.armor = b.def.armor;
  assert(cadence(b, move, 'recovery') > before && inertia(b) > fresh);
  repairFrame(b);
  assert.equal(cadence(b, move, 'recovery'), before);
  a.body.vz = b.body.vz = 30;
  assert.equal(ramLoad(a, b, 0, 1).speed, 0);
  b.body.vz = -20;
  assert.equal(ramLoad(a, b, 0, 1).speed, 50);
}
for (const field of [1, 2, 3, 4, 5]) {
  for (const row of STRIKE_KEYS) assert(Math.abs(sampleKey(STRIKE_KEYS, row[0], field) - row[field]) < 1e-5);
}
{
  const options = { impactFX: 0, comicWords: true }, calls = [];
  const log = (...args) => calls.push(args);
  const kit = { sparks: log, chunks: log }, rings = { star: log, ring: log }, words = { say: log };
  tuneImpacts(options, kit, rings, words);
  function impact() {
    kit.sparks(24);
    kit.chunks(12);
    rings.star(0, 0, 0, 5, 1);
    rings.ring(0, 0, 0, 1, 0, 0, 6, 1);
    words.say('CLANG');
  }
  impact();
  assert.equal(calls.length, 0);
  options.impactFX = 1;
  options.reducedMotion = true;
  options.comicWords = false;
  impact();
  assert.deepEqual(calls.map((v) => v[0]), [6, 3, 0]);
  options.reducedMotion = false;
  options.comicWords = true;
  impact();
  assert.equal(calls.length, 8);
}
{
  const { a, b, world } = arena();
  pressGrab(a, press('grab'), world);
  tickGrab(a, world);
  assert(a.tie.drag && b.tie.drag && b.body.y === a.body.y);
  const c = addFighter(world, 'skidrift', { x: 0, z: 6, yaw: Math.PI });
  if (!world.targets.includes(c)) world.targets.push(c);
  placeFighter(world, c, 0, 0, 6, Math.PI);
  const armor = c.armor;
  Object.assign(a.attack, { dirX: 0, dirZ: 1 });
  hurl(a, world);
  assert.equal(b.projectile?.by, a);
  for (let i = 0; i < 12; i++) stepWorld(world, world.fighters.map(() => createCommand()));
  assert(c.armor < armor && !b.projectile && c.credit.by === a);
}
{
  const { a, b, world } = arena();
  pressGrab(a, press('grab'), world);
  addBox(world.colliders, -5, 0, 0.9, 5, 10, 1.9);
  a.body.vz = 4;
  world.time += 0.3;
  tickGrab(a, world);
  assert(!a.tie.kind && b.state === 'air' && b.armor < b.def.armor);
  placeFighter(world, b, 0, 0, 2.5, Math.PI);
  b.armor = 1;
  b.grab.safe = -1;
  assert(!findFoe(a, world) && !findVictim(a, world));
}
for (const form of ['robot', 'car']) {
  const { world, a, b } = arena(form);
  stepWorld(world, [press('transform'), press('transform')]);
  assert.equal(a.form, form);
  assert.equal(b.form, form);
  const cmd = createCommand();
  const keys = new Set(['KeyX']);
  mapKeys({ down: keys, pressed: keys }, form, {}, 1 / 60, cmd);
  assert(cmd.pressed & ACT.finisher);
  b.armor = 3;
  pressFinisher(a, cmd, world);
  assert.equal(a.tie.kind, 'finish');
  assert.equal(b.form, form);
  deliver(world, b, a, { damage: 15, knock: [9, 0], heavy: true, stop: 0 }, 1, 0);
  assert(!b.tie.kind && !a.tie.kind && b.state !== 'held');
}
{
  const { a, b } = arena();
  assert.equal(routeFor(a, b, 0), null);
  b.yaw = a.yaw;
  assert.equal(routeFor(a, b, 0), ENCORES[a.def.id].rear);
}
{
  const world = createWorld(33, blockPlan());
  addFighter(world, 'hellblock');
  startBout(world, blockPlan(), ['skidrift'], 1, undefined, undefined, 'robot');
  assert(world.fighters.every((f) => f.form === 'robot' && f.flip.p === 1));
  assert.equal(chooseRule('Brawl', 'race'), 'hybrid');
  const place = venue(GRAND_PRIX, 'Time trial');
  startBout(world, place, ['skidrift'], 1, undefined, undefined, 'race');
  world.bout.phase = 'fight';
  assert.equal(world.bout.rule, 'race');
  const crew = createCrew(world, world.fighters, 1);
  let attacks = 0;
  for (const key of ['hit', 'bullet', 'finish', 'super', 'flip', 'swing']) world.events.on(key, () => attacks++);
  const mask = ACT.gun | ACT.fire | ACT.transform | ACT.finisher | ACT.super | ACT.light | ACT.heavy | ACT.grab;
  for (let i = 0; i < 450; i++) {
    crew.think();
    Object.assign(crew.commands[0], { held: mask, pressed: mask, throttle: 1 });
    stepWorld(world, crew.commands);
  }
  assert.equal(attacks, 0);
  assert(world.fighters.every((f) => f.form === 'car' && f.armor === f.def.armor));
  assert(world.show.scores.get(world.fighters[1]).cleared > 0);
}
{
  const { world, a, b } = arena('car');
  b.armor = 2;
  const pad = { buttons: 1 << PAD_BINDINGS.car.fire, previous: 0, values: new Float32Array(16) };
  const cmd = createCommand();
  mapPad(pad, { pad: PAD_BINDINGS }, 'car', {}, cmd);
  pressFinisher(a, cmd, world);
  assert.equal(a.tie.kind, '');
  pad.previous = pad.buttons;
  world.time += 0.25;
  const held = createCommand();
  mapPad(pad, { pad: PAD_BINDINGS }, 'car', {}, held);
  pressFinisher(a, held, world);
  assert.equal(a.tie.cut, ENCORES[a.def.id].crusher);
}
{
  const { world, a } = arena('car');
  world.sinking = { isSafe: () => true, soon: () => false };
  a.armor = 109;
  a.loss.frame = 2;
  a.swims = a.body.afloat = true;
  tickReturns(world);
  assert(a.swims);
  world.time += 3;
  tickReturns(world);
  assert(!a.swims && !a.body.afloat && a.armor === 109 && a.loss.frame === 2);
}
const { world, hero, reset, tick } = createDemo();
let blows = 0;
world.events.on('finishBlow', () => blows++);
const names = new Set();
for (const id of ALL_IDS) {
  const { style } = await loadLook(id);
  for (const [form, key] of [['robot', 'rear'], ['car', 'crusher']]) {
    const cut = ENCORES[id][key];
    names.add(cut.name);
    const demo = library(id, form).find((row) => row.key === key);
    reset(id, form, demo);
    blows = 0;
    tick();
    assert.equal(hero.tie.cut, cut, id + ' ' + key);
    const opponent = world.fighters[1];
    for (let frame = 0; frame < 150 && hero.tie.kind; frame++) {
      if (form === 'robot') {
        const pose = createPose();
        finishPose(pose, { now: world.time }, hero, style);
        assert(pose.every(Number.isFinite), id);
      }
      tick();
    }
    assert.equal(blows, 5, id + ' ' + key);
    assert(!opponent.alive && opponent.fate.way === cut.way && !hero.tie.kind, id);
    assert(opponent.loss[form === 'robot' ? 'arm' : 'wheel']);
  }
}
assert.equal(names.size, ALL_IDS.length * 2);
console.log('Stage 12 passed, including ' + names.size + ' additional finishers.');
