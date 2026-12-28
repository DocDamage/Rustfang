import assert from 'node:assert/strict';
import {createWorld,addFighter,stepWorld} from '../src/core/sim.js';
import {venue,GRAND_PRIX} from '../src/arena/venues.js';
import {checkpoint} from './ai-checkpoint.js';
import {forceForm} from '../src/modes/state.js';
import {addBlock} from '../src/physics/colliders.js';
import {ACT} from '../src/core/input/actions.js';

function setup({fighter='hellblock',speed=0,rain=true,form='car',rise=0}={}){
  const w=createWorld(19,venue(GRAND_PRIX,'Time trial')),h=addFighter(w,fighter),b=h.body;
  forceForm(h,form);
  Object.assign(b,{x:-153,y:0,z:199,vx:speed,vy:0,vz:0,grounded:true,afloat:false});
  h.yaw=Math.PI/2;h.swims=false;
  Object.assign(w.air,{minutes:865,front:+rain,water:rain?3.05:0,soil:rain?.95:0,temperature:16});
  const ai=checkpoint(w,{x:-108,y:rise,z:199});
  return {w,h,b,ai,cmd:ai.brain.hands.cmd};
}
for(const locked of [true,false]){
  const {ai,h}=setup();
  if(locked)ai.bout.mode.stats.get(h).lock='car';
  for(let i=0;i<58;i++)ai.tick();
  assert.equal(ai.intents.has('bog'),!locked);
  assert.equal(ai.forms.has('robot'),!locked);
}
const dry=setup({speed:47,rain:false}),wet=setup({speed:47});
for(let i=0;i<21;i++){dry.ai.tick();wet.ai.tick();}
assert(wet.cmd.brake>.7&&dry.cmd.brake===0);
assert(!(wet.cmd.held&ACT.boost)&&wet.b.vx<dry.b.vx);
assert(wet.ai.intents.has('detour'));
for(const narrow of [true,false]){
  const {w,ai,cmd}=setup({form:'robot',rain:false});
  w.colliders.land={heightAt:()=>0,waterAt:(x,z)=>x>-149&&(!narrow||Math.abs(z-199)<1)?2:-Infinity};
  ai.tick();
  assert(ai.intents.has(narrow?'detour':'cross'));
  assert.equal(Boolean(cmd.pressed&ACT.transform),!narrow);
}
for(const canBreak of [true,false]){
  const {ai,w,cmd}=setup({speed:24,rain:false,rise:4});
  const shape=addBlock(w.colliders,{x:-145,z:199,hx:.5,hz:2,y0:0,y1:4});
  const node=w.place.show.nodes[0];node.hp=15;node.shapes.push(shape);
  ai.bout.mode.rules.destructible=canBreak;
  ai.tick();
  assert(ai.intents.has(canBreak?'breach':'climb'));
  assert.equal(Boolean(cmd.pressed&ACT.transform),!canBreak);
}
console.log('PASS mud, lock, braking, boost, detour, crossing, breach, climb');

// Run real multiplayer simulation rules including countdown and checkpoint scoring.
import {startBout,rivalsOf} from '../src/core/line-up.js';
import {createCrew} from '../src/ai/crew.js';
import {rulesFor} from '../src/modes/catalog.js';
for(const id of ['death-race','rally']){
  const place=venue(GRAND_PRIX,'Time trial'),w=createWorld(23,place);
  const hero=addFighter(w,'hellblock');
  startBout(w,place,rivalsOf(hero.def.id).slice(0,3),1,undefined,rulesFor(id,{players:4}));
  const crew=createCrew(w,w.fighters,1),seen=new Set();
  Object.assign(w.air,{front:1,water:3,soil:.95});
  for(let i=0;i<720;i++){
    crew.think();
    for(const bot of crew.brains)if(bot.intent)seen.add(bot.intent);
    stepWorld(w,crew.commands);
  }
  const scores=[...w.bout.mode.stats.values()].map(s=>s.checkpoint);
  console.log(id,[...seen],scores);
  assert.equal(w.bout.rule,'hybrid');
  assert(seen.has('bog')&&scores.some(s=>s>0));
}

// A vulnerable surface beside the route must only be targeted under a rival.
import {carry} from '../src/weapons/arms.js';
for(const sameTeam of [false,true]){
  const {w,h}=setup({rain:false,form:'robot'});
  const rival=addFighter(w,rivalsOf(h.def.id)[0]);
  const x=-153,z=219;
  Object.assign(rival.body,{x,y:1,z,vx:0,vy:0,vz:0,grounded:true});
  const shape=addBlock(w.colliders,{x,z,hx:2,hz:2,y0:0,y1:1});
  const node=w.place.show.nodes[0];node.hp=15;node.shapes.push(shape);
  carry(h,'power');
  const ai=checkpoint(w,{x:-108,y:0,z:199});
  ai.bout.mode.rules.teams=true;
  ai.bout.mode.stats.get(h).team=0;
  ai.bout.mode.stats.set(rival,{team:sameTeam?0:1});
  ai.tick();
  assert.equal(ai.intents.has('cutoff'),!sameTeam);
  assert.equal(!!(ai.brain.hands.cmd.pressed&ACT.fire),!sameTeam);
}
console.log('PASS rival support aim and teammate exclusion');

import {GUESTS} from '../src/config/fighters.js';
for(const fighter of GUESTS){
  const {ai,b}=setup({fighter});
  for(let i=0;i<90;i++)ai.tick();
  assert(ai.intents.has('bog')&&ai.forms.has('robot')&&b.x>-153);
  console.log('PASS mud escape',fighter);
}
