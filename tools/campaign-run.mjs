// Stock player, regular controls, real CPU. No position, damage, timer or charge overrides.
import assert from 'node:assert/strict';
import { createWorld, addFighter, stepWorld } from '../src/core/sim.js';
import { startBout } from '../src/core/line-up.js';
import { ACT, createCommand } from '../src/core/input/actions.js';
import { createCrew } from '../src/ai/crew.js';
import { createArenas } from '../src/core/arenas.js';
import { TILL, pattern } from '../src/story/till.js';
import { SECRET, faceBoss } from '../src/story/encounter.js';
import { habits, itinerary } from '../src/story/progress.js';
import { randomParts } from '../src/build/builds.js';
import { randomSign } from '../src/build/signature.js';

import { pattern as iron } from '../src/story/iron-tithe.js';
import { pattern as prism } from '../src/story/prismwrit.js';

const patterns = { till: pattern, 'iron-tithe': iron, prismwrit: prism };

export function clearRoute(id, side = '', limit = 12) {
  const spec = side ? SECRET[side] : TILL;
  const seen = new Set();
  let memory = habits();
  const world = createWorld();
  const arenas = createArenas({ world });
  const hero = addFighter(world, id);
  // The reward booth can fight in a regular bout but cannot enter Story.
  const reward = id === 'till';
  const route = reward ? ['hellblock'] : side ? [side] : [...itinerary(hero.def.id), 'till'];
  let phase = 0;
  let attempts = 0;

  function pilot(cmd, rival, i, boss, retry) {
    const p = hero.body, t = rival.body;
    const dx = t.x - p.x, dz = t.z - p.z, gap = Math.hypot(dx, dz);
    cmd.aimYaw = Math.atan2(dx, dz);
    cmd.aimPitch = Math.atan2(t.y + t.height * 0.5 - p.y - 2, gap);
    cmd.held = ACT.gun | ACT.fire;
    cmd.pressed = i % 11 === 0 ? ACT.fire : 0;
    if (hero.form === 'car' && i % 30 === 0) cmd.pressed |= ACT.transform;
    if (hero.form !== 'robot') return;
    cmd.moveX = 0;
    const rail = boss && !side && phase === 2;
    const keepAway = !boss && retry % 3 === 1;
    const distance = keepAway ? 13 : 6;
    cmd.moveY = gap > distance ? 1 : gap < distance - 4 && distance > 6 ? -1 : 0;
    // Attack from the deck when the boilers are out of rifle range.
    if (rail && retry && i % (95 + retry * 7) === 0 && gap < 19) cmd.pressed |= ACT.jump;
    if (hero.finish.target) cmd.pressed |= ACT.finisher;
    if (!rail && retry && (hero.state !== 'ok' || (gap < 7 && rival.attack.phase === 'startup')) && i % 8 === 0) {
      cmd.moveY = 0;
      cmd.pressed |= ACT.shield;
    }
    if (keepAway && gap < 9) cmd.moveX = Math.sin(i / 54);
    if (i % 12 === 0 && gap < 6) cmd.pressed |= ACT.light;
    if (i % 121 === 0 && gap < 10) cmd.pressed |= ACT.super;
    if (i % 71 === 0 && gap < 9) cmd.pressed |= ACT.ultimate;
    if (i % 31 === 0 && gap < 7) cmd.pressed |= ACT.heavy;
    if (i % 220 === 0 && gap > 10 && !boss) cmd.pressed |= ACT.jump;
  }

  function play(name, index, retry) {
    attempts++;
    const boss = !!side || name === 'till';
    const place = arenas.plan(boss ? SECRET[name]?.arena ?? 'Empty yard' : arenas.current);
    place.sinkOff = true;
    if (!boss) place.plan = { ...place.plan, starts: [[0, -20, 0], [0, 20, Math.PI]] };
    startBout(world, place, [name], 0, () => boss ? undefined : randomParts(world.rng),
      (id) => boss ? '' : randomSign(id, world.rng));
    const rival = world.fighters[1];
    if (!reward) world.bout.story = { boss, number: index + 1 };
    for (const f of world.fighters) f.lives = 1;
    if (boss) faceBoss(world, spec, patterns[name], phase, (i) => {
      phase = i;
      seen.add(i);
      memory = habits(world.encounter.memory);
    }, habits(memory));
    const crew = createCrew(world, [rival], 0);
    const cmd = createCommand();
    const commands = [cmd, ...crew.commands];
    for (let i = 0; i < 12000 && world.bout.phase !== 'over'; i++) {
      pilot(cmd, rival, i, boss, retry);
      crew.think();
      stepWorld(world, commands);
      assert(Number.isFinite(hero.body.y) && Number.isFinite(rival.armor));
    }
    return world.bout.winner === hero;
  }

  for (const [index, name] of route.entries()) {
    let wins = false;
    for (let retry = 0; !wins && retry < limit; retry++) wins = play(name, index, retry);
    assert(wins, id + ' stalled against ' + name + ' in phase ' + phase);
  }
  assert.deepEqual([...seen], reward ? [] : spec.names.map((_, i) => i));
  return attempts;
}
