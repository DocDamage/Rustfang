// Brave pedestrians against machines: who dares, what it costs the machine, and how it gets rid of them.
import { BLOWS, BRAWL, MOB } from '../src/config/brawl.js';
import { CROWD } from '../src/config/crowd.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { FOLK, ROLES, roleIndex } from '../src/config/folk.js';
import { cityPlan } from '../src/core/places.js';
import { BOT, CAR } from '../src/core/fighter.js';
import { edgeOf, isBrave } from '../src/crowd/mob.js';
import { FANCY, BASIC } from '../src/render/crowd/fights/shared.js';
import { SIGNATURES, against } from '../src/render/crowd/fights/bout.js';
import { actMob } from '../src/render/crowd/fights/index.js';
import { LAND } from '../src/render/crowd/fights/stance.js';
import { createPose } from '../src/render/crowd/pose.js';
import { createReport, createRun } from './harness.mjs';

const { check, finish } = createReport('mob');
const street = { x: -52, z: -110 }; // in the road between two blocks
const brave = FOLK.map((_, who) => who).filter(isBrave);

/** A machine standing in the road, with nobody else about but `count` people of our choosing beside it. */
function begin({ id = 'hellblock', robot = false, count = 1, who = brave, near = 9, seed = 7, dare = 0 } = {}) {
  const run = createRun({ place: cityPlan(), id, seed, ...street, yaw: 0.4 });
  const { world, f } = run;
  world.dummies.length = 0;
  world.targets.length = 0;
  world.bout = { phase: 'fight', order: [], level: 1, clock: 0, fightAt: 0, left: 9 };
  if (robot) run.tap('transform', 1);
  const seen = { dared: [], mobbed: [], runOver: [], wrecked: [] };
  for (const name of Object.keys(seen)) world.events.on(name, (e) => seen[name].push({ at: world.time, ...e }));
  const people = world.crowd.people.slice(0, count);
  for (const p of world.crowd.people) Object.assign(p, { state: 'gone', wait: 1e9 });
  people.forEach((p, i) => {
    const a = i * 2.3 - 1.4;
    Object.assign(p, { state: 'walk', who: who[(i * 7) % who.length], x: f.body.x + Math.sin(a) * near, y: 0,
      z: f.body.z + Math.cos(a) * near, block: 0, lookAt: 0, work: false, foe: null, calm: 1e9, dare, speed: 0 });
  });
  /** Waits for the first of them to square up. */
  const met = () => {
    for (let i = 0; i < 1800 && people[0].squared < 0; i++) run.wait(1 / 60);
    return people[0].squared >= 0;
  };
  return { run, world, f, people, seen, met, p: people[0] };
}

{
  const lacking = ROLES.filter(({quiet}, i) => brave.some((who) => roleIndex(who) === i) === !!quiet);
  check('each fighting trade has volunteers and quiet roles never join', lacking.length === 0,
    `${brave.length} of ${FOLK.length} people`);
  check('and somebody who is not', brave.length < FOLK.length / 2);
  const late = Object.entries({ basic: BASIC, fancy: FANCY, own: Object.values(SIGNATURES).flat() })
    .flatMap(([kind, list]) => list.filter(({ aim, time }) => aim !== 'thrown'
      && (time * LAND > BLOWS[kind].lands || BLOWS[kind].lands + time * (1 - LAND) > BLOWS[kind].every)));
  check('every move fits in the time there is for it', late.length === 0, late.map(({ name }) => name).join(', '));
  const used = new Set();
  for (const who of brave) for (let k = 0; k < 1; k += 0.05) used.add(against(who, 'own', k).name);
  check('they use what they know from work', used.size > 480 && !used.has('Towed Away'), `${used.size} moves`);
}

for (const id of ['hellblock', 'sawtooth', 'greasetrap', 'warbringer']) {
  for (const robot of [false, true]) {
    const { run, world, f, seen, p } = begin({ id, robot });
    const pose = createPose();
    let furthest = 0;
    let bad = 0;
    const right = f.form === (robot ? BOT : CAR);
    run.wait(20, () => {
      if (!p.prey || p.squared < 0) return;
      furthest = Math.max(furthest, Math.abs(edgeOf(f, p.x, p.z).gap - BRAWL.gap));
      actMob(pose, p, world.time);
      if (!Number.isFinite(pose.ahead + pose.twist + pose.hands[0].x + pose.hands[1].z)) bad += 1;
    });
    const what = `${id} as a ${robot ? 'robot' : 'car'}`;
    const cost = seen.mobbed.reduce((sum, e) => sum + e.damage, 0);
    check(`somebody brave goes for ${what}`, right && seen.mobbed.length === MOB.blows && cost >= 8,
      `${seen.mobbed.length} blows, ${cost} armor`);
    check('from beside it', furthest < 0.3 && bad === 0, `${furthest.toFixed(2)} m out`);
    check('and then runs for it', !p.prey && (p.state === 'flee' || edgeOf(f, p.x, p.z).gap > 4), p.state);
  }
}

{
  const { run, seen, p } = begin({ who: FOLK.map((_, who) => who).filter((who) => !isBrave(who)), near: 5 });
  run.wait(1);
  check('the others still run', seen.dared.length === 0 && p.state === 'flee', p.state);
}

{
  const { run, world, f, seen } = begin({ count: 9 });
  let most = 0;
  run.wait(8, () => { most = Math.max(most, world.crowd.people.filter((p) => p.prey === f).length); });
  check('only so many at a time', most === MOB.most, `${most} of 9`);
  const crew = world.crowd.people.filter((p) => p.prey === f && p.squared >= 0);
  const tight = crew.some((p) => crew.some((q) => q !== p && Math.hypot(p.x - q.x, p.z - q.z) < 0.8));
  check('and not on top of each other', !tight);
  let least = f.armor = MOB.spares + 1;
  for (const p of world.crowd.people) p.dare = 0;
  run.wait(25, () => { least = Math.min(least, f.armor); });
  check('they never finish a machine off', f.alive && least === MOB.spares && !seen.wrecked.length,
    `${least} armor left`);
}

{
  const { run, f, seen, met, p } = begin();
  const there = met();
  f.shield.until = Infinity;
  const { armor } = f;
  run.wait(3);
  check('a shield keeps them off', there && seen.mobbed.length > 0 && f.armor >= armor);
  f.shield.until = -100;
  run.pedals(1, 0).wait(2.5);
  check('driving off ends it', !p.prey && (p.state !== 'walk' || run.speed() > 10), p.state);
}

{
  const { run, f, seen, met, p } = begin({ robot: true });
  const there = met();
  run.cmd.aimYaw = Math.atan2(p.x - f.body.x, p.z - f.body.z);
  run.tap('light', 0.5);
  check('a robot can swat them away', there && seen.runOver.length === 1 && !p.prey && p.state !== 'walk',
    p.state);
}

{
  const { run, world, seen } = begin({ count: 9 });
  let early = 0;
  world.bout.phase = 'countdown';
  run.wait(20, () => {
    if (world.time < 12) Object.assign(world.bout, { phase: 'countdown', clock: 0 });
    if (world.time < 12) early = seen.dared.length;
  });
  check('nobody jumps the bell', early === 0 && seen.dared.length > 0, `${seen.dared.length} after it`);
}

{
  const { run, world, f, people } = begin({ count: 9 });
  const least = CROWD.run[1] / 60 + 0.09;
  let leap = 0;
  run.wait(40, () => {
    for (const p of people) {
      if (p.state === 'walk' || p.state === 'flee') leap = Math.max(leap, Math.hypot(p.x - p.px, p.z - p.pz));
      if (world.tick % 600 === 0) p.dare = 0;
    }
    if (world.tick % 900 === 0) f.body.x += 6;
  });
  check('nobody jumps from one place to another', leap < least, `${leap.toFixed(2)} m in a tick`);
}

{
  const ids = Object.keys(FIGHTERS);
  const none = ids.filter((id) => {
    const { run, seen } = begin({ id, near: 7 });
    run.wait(12);
    return !seen.mobbed.length;
  });
  check(`all ${ids.length} machines can be got at`, none.length === 0, none.join(', '));
}

finish();
