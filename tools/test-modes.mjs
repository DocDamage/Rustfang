import assert from 'node:assert/strict';
import { MODES, rulesFor } from '../src/modes/catalog.js';
import { tagPartner } from '../src/modes/tag.js';
import { createCareer, CHAMPIONSHIPS } from '../src/modes/career.js';
import { record, allied } from '../src/modes/state.js';
import { createWorld, addFighter, stepWorld } from '../src/core/sim.js';
import { startBout, rivalsOf } from '../src/core/line-up.js';
import { arenaPlan } from '../src/core/places.js';
import { EMPTY_YARD } from '../src/arena/plaza.js';
import { ACT, createCommand } from '../src/core/input/actions.js';
import { createCrew } from '../src/ai/crew.js';

const start = (id, overrides = {}) => {
  const rules = rulesFor(id, overrides), place = arenaPlan(EMPTY_YARD);
  const world = createWorld(4, place), hero = addFighter(world, 'hellblock');
  startBout(world, place, rivalsOf(hero.def.id).slice(0, rules.players - 1), 1, undefined, rules);
  const crew = createCrew(world, world.fighters.slice(1), 1), cmd = createCommand();
  const tick = (n = 1, bots = false) => {
    for (let i = 0; i < n; i++) {
      if (bots) crew.think();
      stepWorld(world, [cmd, ...crew.commands]);
    }
  };
  tick(160);
  return { world, hero, m: world.bout.mode, cmd, tick };
};
for (const mode of MODES) {
  const { world, hero, m, cmd, tick } = start(mode.id);
  assert.equal(world.fighters.length, m.rules.players);
  assert.equal(world.bout.phase, 'fight');
  const form = hero.form;
  cmd.pressed = ACT.transform;
  tick(1, true);
  cmd.pressed = 0;
  tick(20, true);
  if (m.rules.form === 'car' || m.rules.form === 'robot') assert.equal(hero.form, form);
  for (const f of world.fighters) assert.ok(Number.isFinite(f.body.x + f.body.z + f.armor));
  console.log('PASS playable simulation', mode.name);
}
const move = (f, p) => Object.assign(f.body, p, {vx:0, vy:0, vz:0});
{
  const {world, hero, m, tick} = start('death-race', {goal:1});
  for (const p of m.points) { move(hero,p); tick(); }
  assert.equal(world.bout.winner, hero);
  assert.equal(world.bout.phase,'ending');
  tick(150);
  assert.equal(world.bout.phase,'over');
  console.log('PASS race gates and results');
}
{
  const {world, hero, m, tick} = start('core', {goal:1});
  const ally = world.fighters[2];
  assert.ok(allied(hero,ally,world));
  const armor = hero.armor;
  hero.suffer(50,ally);
  assert.equal(hero.armor,armor);
  move(hero,m.cores[1].home); tick();
  assert.equal(m.cores[1].carrier,hero);
  move(hero,m.cores[0].home); tick();
  assert.equal(world.bout.winner,hero);
  console.log('PASS team protection and core capture');
}
{
  const {world, hero, m, tick} = start('motorball',{goal:1});
  Object.assign(m.ball,m.cores[1].home);
  tick();
  assert.equal(record(world, world.bout.winner).team, record(world, hero).team);
  console.log('PASS goal scoring');
}
{
  const {world,hero,m,tick} = start('horde',{goal:2});
  world.fighters.slice(1).forEach(f=>f.wreck(hero));
  tick(260);
  assert.equal(m.wave,2);
  assert.ok(world.fighters.slice(1).every(f=>f.alive));
  world.fighters.slice(1).forEach(f=>f.wreck(hero));
  assert.equal(world.bout.winner,hero);
  console.log('PASS wave respawn and win');
}
{
  const {world, hero, m, tick} = start('salvage',{goal:1});
  move(hero,m.caches[0]);tick();
  move(hero,m.center);tick();
  assert.equal(world.bout.winner,hero);
  console.log('PASS salvage and extraction');
}
{
  const {world,hero,m,tick}=start('king',{goal:1});
  move(hero,m.zones[0]);tick(70);
  assert.equal(world.bout.winner,hero);
  console.log('PASS territory scoring');
}
{
  const {world,hero,m,tick}=start('ring',{lives:1,players:2});
  const rival=world.fighters[1];
  move(rival,{x:m.center.x+m.ring+5,y:0,z:m.center.z});tick();
  assert.equal(world.bout.winner,hero);
  console.log('PASS ring elimination');
}
{
  const store = { value:null, recall(){return this.value;}, remember(k,v){this.value=structuredClone(v);} };
  const owned = new Set();
  const locker = {has:id=>owned.has(id),earn:id=>owned.add(id)};
  const career=createCareer(locker,store);
  for (const c of CHAMPIONSHIPS) {
    assert.equal(career.start(c.id),c.events[0]);
    c.events.forEach((event)=>{assert.equal(career.current,event);career.record(1);});
    assert.equal(career.records[c.id].titles,1);
  }
  assert.equal(owned.size,CHAMPIONSHIPS.length);
  assert.equal(createCareer(locker,store).records.motor.titles,1);
  console.log('PASS championships and persistent garage rewards');
}
{
  const {world, hero, cmd, tick}=start('tag');
  const old=hero.def.id, partner=world.fighters[3].def.id;
  cmd.held=ACT.board;cmd.pressed=ACT.transform;
  assert.ok(tagPartner(world, cmd));assert.equal(hero.def.id,partner);
  assert.equal(world.fighters[3].def.id,old);
  tick(5);
  assert.equal(new Set(world.fighters.map(f=>f.def.id)).size,6);
  console.log('PASS tag control transfer');
}
{
  const {world,hero,cmd,tick}=start('last-flip');
  cmd.pressed=ACT.transform;tick();assert.equal(hero.form,'robot');
  tick();assert.equal(hero.form,'robot');
  console.log('PASS one transformation per life');
}
{
  const {world,hero,m,tick}=start('roulette');
  m.nextFlip=0;tick();
  assert.equal(hero.form,'robot');
  console.log('PASS timed transformation');
}
{
  const {world,hero,m,tick}=start('drift');
  hero.car.drifting=true;
  hero.body.vx=20;tick();
  assert.ok(record(world,hero).score>0);
  console.log('PASS drift score');
}
assert.equal(rulesFor('custom',{players:99,minutes:-1,lives:400}).players,6);
console.log('ALL MODE TESTS PASSED');
