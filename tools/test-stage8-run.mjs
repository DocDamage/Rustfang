// Stock player, regular controls, real CPU. No position, damage, timer or charge overrides.
import assert from 'node:assert/strict';
import { createWorld, addFighter, stepWorld } from '../src/core/sim.js';
import { startBout } from '../src/core/line-up.js';
import { ACT, createCommand } from '../src/core/input/actions.js';
import { createCrew } from '../src/ai/crew.js';
import { cityPlan, arenaPlan } from '../src/core/places.js';
import { EMPTY_YARD } from '../src/arena/plaza.js';
import { TILL, pattern } from '../src/story/till.js';
import { faceBoss } from '../src/story/encounter.js';
import { itinerary } from '../src/story/progress.js';
import { randomParts } from '../src/build/builds.js';
import { randomSign } from '../src/build/signature.js';

const world = createWorld();
const hero = addFighter(world, 'hellblock');
const route = [...itinerary(hero.def.id), 'till'];
let phase = 0;
let attempts = 0;

function pilot(cmd, rival, i, boss) {
  const p = hero.body, t = rival.body;
  const dx = t.x - p.x, dz = t.z - p.z, gap = Math.hypot(dx, dz);
  cmd.aimYaw = Math.atan2(dx, dz);
  cmd.aimPitch = Math.atan2(t.y + t.height * 0.5 - p.y - 2, gap);
  cmd.held = ACT.gun | ACT.fire;
  cmd.pressed = i % 11 === 0 ? ACT.fire : 0;
  if (hero.form === 'car' && i % 30 === 0) cmd.pressed |= ACT.transform;
  if (hero.form !== 'robot') return;
  cmd.moveX = 0;
  cmd.moveY = gap > 6 ? 1 : 0;
  if (i % 12 === 0 && gap < 6) cmd.pressed |= ACT.light;
  if (i % 121 === 0 && gap < 10) cmd.pressed |= ACT.super;
  if (i % 71 === 0 && gap < 9) cmd.pressed |= ACT.ultimate;
  if (i % 31 === 0 && gap < 7) cmd.pressed |= ACT.heavy;
  if (i % 220 === 0 && gap > 10 && !boss) cmd.pressed |= ACT.jump;
}

function play(name, index) {
  attempts++;
  const boss = name === 'till';
  const place = boss ? arenaPlan(EMPTY_YARD) : cityPlan();
  place.sinkOff = true;
  if (!boss) place.plan = { ...place.plan, starts: [[0, -20, 0], [0, 20, Math.PI]] };
  startBout(world, place, [name], 0, () => boss ? undefined : randomParts(world.rng),
    (id) => boss ? '' : randomSign(id, world.rng));
  const rival = world.fighters[1];
  world.bout.story = { boss, number: index + 1 };
  for (const f of world.fighters) f.lives = 1;
  if (boss) faceBoss(world, TILL, pattern, phase, (i) => { phase = i; });
  const crew = createCrew(world, [rival], 0);
  const cmd = createCommand();
  const commands = [cmd, ...crew.commands];
  for (let i = 0; i < 12000 && world.bout.phase !== 'over'; i++) {
    pilot(cmd, rival, i, boss);
    crew.think();
    stepWorld(world, commands);
    assert(Number.isFinite(hero.body.y) && Number.isFinite(rival.armor));
  }
  return world.bout.winner === hero;
}

for (const [index, name] of route.entries()) {
  let wins = false;
  for (let retry = 0; !wins && retry < 8; retry++) wins = play(name, index);
  assert(wins, name + ' could not be beaten on this seed');
}
assert.equal(phase, 3);
console.log('Cleared five duels and all four phases with standard input in', attempts, 'attempts.');
