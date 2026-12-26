// Checks whole fights: how long a kill takes, what flipping is worth, how bots behave, and the falling tower.
import { pickErrand } from '../src/ai/choose.js';
import { shoot } from '../src/ai/trigger.js';
import { unstick } from '../src/ai/unstick.js';
import { createCrew } from '../src/ai/crew.js';
import { BOTS } from '../src/config/bots.js';
import { RAGE } from '../src/config/ultimates.js';
import { ACT } from '../src/core/input/actions.js';
import { FIGHTER_IDS } from '../src/config/fighters.js';
import { rivalsOf, startBout } from '../src/core/line-up.js';
import { blockPlan } from './fixtures/block.mjs';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';
import { BOT, CAR, duel } from './duel.mjs';
import { createReport } from './harness.mjs';
import { createRing } from './ring.mjs';

const DUELS = 40;
const report = createReport('match');
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const duels = (only, from) => Array.from({ length: DUELS }, (_, i) => duel(from + i, { only }));

{
  const both = middle(duels('', 1000).map((d) => d.fought));
  report.check('one life, one against one, takes one to five minutes', both >= 60 && both <= 300,
    `middle of ${DUELS}: ${both.toFixed(1)}s`);
  for (const form of [CAR, BOT]) {
    const won = duels(form, 1).filter((d) => d.won === 'a').length;
    report.check(`staying a ${form} loses to flipping`, won / DUELS < 0.4, `won ${won} of ${DUELS}`);
  }
}

{
  const ring = createRing({ gap: 4, ids: ['blacktop', 'hellblock'] });
  const { world, a, b } = ring;
  const [counter, brawler] = createCrew(world, [a, b], 1).brains;
  const pickup = { x: 10, z: 0, y: 0, health: true, wait: 0 };
  world.pickups.push(pickup);
  for (const f of [a, b]) f.armor = f.def.armor / 2;
  report.check('Blacktop breaks for repairs sooner than Hellblock at half armor',
    pickErrand(counter, world) === pickup && !pickErrand(brawler, world));

  world.bout.clock = BOTS.longDuel;
  const stays = !pickErrand(counter, world);
  a.armor = a.def.armor * (BOTS.critical - 0.01);
  report.check('late duelists only leave for emergency repairs', stays && pickErrand(counter, world) === pickup);

  counter.target = b;
  a.rage = RAGE.full;
  ring.wait(0.1);
  shoot(counter, world);
  const waited = !(counter.hands.taps & ACT.ultimate);
  ring.down(1, 'light').wait(0.05);
  counter.lookAt = world.time;
  shoot(counter, world);
  report.check('Blacktop saves the counter ultimate for an incoming attack',
    waited && Boolean(counter.hands.taps & ACT.ultimate));
}

{
  const { world, a } = createRing({ ids: ['warbringer', 'hellblock'] });
  const [brain] = createCrew(world, [a], 1).brains;
  Object.assign(a.body, { grounded: true, slopeX: 0, slopeZ: 0.7 });
  const { x, y, z } = a.body;
  Object.assign(brain.snag, { x, y, z, tries: 1, since: world.time - 0.5 });
  brain.hands.cmd.moveY = 1;
  report.check('a blocked robot walks downhill instead of flipping back into the ramp',
    unstick(brain, world) && Math.cos(brain.snag.yaw) < -0.99 && !(brain.hands.taps & ACT.transform));
}

/** One world, match after match, with a bot in the player's place. */
function season(matches, level) {
  const world = createWorld(77, blockPlan());
  addFighter(world, FIGHTER_IDS[0]);
  const did = new Set();
  for (const name of ['stick', 'flip', 'jump', 'shield', 'parry', 'pickup', 'super', 'dodge', 'break', 'reflect']) {
    world.events.on(name, () => did.add(name));
  }
  world.events.on('hit', (h) => h.attacker.combo?.hits > 2 && did.add('combo'));
  const winners = [];
  let most = 0;
  let broken = false;
  for (let i = 0; i < matches; i++) {
    startBout(world, blockPlan(), rivalsOf(FIGHTER_IDS[0]), level);
    const crew = createCrew(world, world.fighters, level);
    const [me] = crew.brains;
    const began = world.time;
    while (world.bout.phase !== 'over' && world.time - began < 1800) {
      crew.think();
      stepWorld(world, crew.commands);
      const after = crew.brains.filter((b) => b !== me && b.f.alive && b.target === world.hero).length;
      if (world.bout.left > BOTS.onPlayer + 1) most = Math.max(most, after);
      broken ||= world.fighters.some((f) => !Number.isFinite(f.body.x + f.body.y + f.body.z + f.armor));
    }
    winners.push(world.bout.phase === 'over' ? world.bout.winner.def.id : 'nobody');
  }
  return { did, winners, most, broken };
}
{
  const { did, winners, most, broken } = season(3, 1);
  report.check('three matches in a row end with a winner', !winners.includes('nobody') && !broken, winners.join(', '));
  report.check('at most two bots go for the player', most <= BOTS.onPlayer, `${most}`);
  const wanted = ['stick', 'flip', 'jump', 'shield', 'pickup', 'super', 'dodge', 'break', 'combo'];
  const missing = wanted.filter((name) => !did.has(name));
  report.check('bots climb, flip, leap, shield, dodge, break out, use combos, supers and pickups', !missing.length,
    missing.length ? `never: ${missing.join(', ')}` : '');
}

/** Brings the tower down from its east side, so it falls west. */
function topple(ring) {
  const { towers: [tower] } = ring.world.ruin;
  ring.world.ruin.hurt(tower.box.x1, 8, tower.middle.z, 2, 5000, ring.a);
  return tower;
}
{
  const ring = createRing({ gap: 90 });
  const tower = topple(ring);
  const at = {};
  for (const name of ['towerFalls', 'towerFell']) ring.world.events.on(name, () => { at[name] = ring.world.time; });
  const { danger } = tower;
  Object.assign(ring.b.body, { x: (danger.x0 + danger.x1) / 2, z: (danger.z0 + danger.z1) / 2 });
  ring.wait(10);
  report.check('the tower groans for three seconds, then falls', Math.abs(at.towerFalls - 3) < 0.1 && at.towerFell < 9,
    `falls ${at.towerFalls?.toFixed(1)}s, down ${at.towerFell?.toFixed(1)}s`);
  report.check('it falls away from its most damaged side', tower.plan.frame.dx === -1);
  const half = ring.b.def.armor / 2;
  report.check('being crushed costs half', Math.abs(ring.lost() - half) < 0.6 && ring.times('crushed') === 1,
    `${ring.lost().toFixed(1)}`);
  const { world, b } = ring;
  const top = tower.plan.wreck.blocks[0];
  Object.assign(b.body, { x: (top.x0 + top.x1) / 2, y: top.y1 + 2, z: (top.z0 + top.z1) / 2, vx: 0, vy: 0, vz: 0 });
  ring.wait(1);
  report.check('the wreck can be stood on', b.body.grounded && b.body.y > 1, `${b.body.y.toFixed(1)} m up`);
  report.check('the street map changed with it', world.ruin.shape > 0);
}
{
  const ring = createRing({ gap: 90 });
  const { towers: [tower] } = ring.world.ruin;
  Object.assign(ring.a.body, { x: tower.middle.x, y: tower.core.y1 + 0.1, z: tower.middle.z });
  ring.wait(0.3);
  topple(ring);
  ring.wait(4.2);
  const riding = Boolean(ring.a.riding);
  ring.tap(0, 'jump', 5);
  const lost = ring.a.def.armor - ring.a.armor;
  report.check('it can be ridden down and leapt off', riding && ring.times('leapOff') === 1 && lost < 1,
    `lost ${lost.toFixed(0)} armor`);
}
{
  const world = createWorld(9, blockPlan());
  addFighter(world, 'hellblock');
  world.hero = null;
  startBout(world, blockPlan(), rivalsOf('hellblock'), 1);
  const crew = createCrew(world, world.fighters, 1);
  const { towers: [tower] } = world.ruin;
  let inside = 0;
  let caught = 0;
  world.events.on('crushed', () => { caught += 1; });
  for (let i = 0; i < 60 * 14; i++) {
    crew.think();
    stepWorld(world, crew.commands);
    if (i !== 200) continue;
    world.ruin.hurt(tower.box.x1, 8, tower.middle.z, 2, 5000, null);
    const { x0, x1, z0, z1 } = tower.danger;
    // Everybody starts in the open part of the danger area, at street level.
    world.fighters.forEach((f, n) => {
      if (n > 3) return;
      Object.assign(f.body, { x: x0 + 3 + n * 4, y: 0.1, z: (z0 + z1) / 2, vx: 0, vz: 0 });
      inside += x0 < x1 ? 1 : 0;
    });
  }
  report.check('bots run from under it', caught <= 1, `${caught} of ${inside} caught`);
}
report.finish();
