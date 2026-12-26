import assert from 'node:assert/strict';
import { BOSS_VARIANTS } from '../src/modes/variants.js';
import { variantLook } from '../src/vehicles/boss-variants.js';
import { loadLook } from '../src/vehicles/roster.js';
import { createWorld,addFighter,stepWorld } from '../src/core/sim.js';
import { startBout } from '../src/core/line-up.js';
import { arenaPlan } from '../src/core/places.js';
import { EMPTY_YARD } from '../src/arena/plaza.js';
import { rulesFor } from '../src/modes/catalog.js';
import { createCommand } from '../src/core/input/actions.js';
import { planContract } from '../src/modes/patrol-plan.js';
import { createProfile,watchAwards } from '../src/core/profile.js';
import { activeCinema } from '../src/modes/boss-cinema.js';
import { selection } from '../src/story/progress.js';
import { finishMode } from '../src/core/bout.js';

const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const setup=(id,options={})=>{
 const place=arenaPlan(EMPTY_YARD),w=createWorld(91,place),h=addFighter(w,'hellblock');
 const r=rulesFor(id,options),profile=createProfile();
 watchAwards(w,profile);
 startBout(w,place,r.boss?[r.bossTarget]:['sawtooth','pallbearer'],1,undefined,undefined,'hybrid',r);
 const cmds=w.fighters.map(createCommand),tick=(n=1)=>{for(let i=0;i<n;i++)stepWorld(w,cmds);};
 return {w,h,m:w.bout.mode,profile,tick};
};
for(const v of BOSS_VARIANTS){
 const base=await loadLook(v.id),alt=variantLook(v.id,base),parts=base.model.parts;
 assert.equal(alt.model.parts.length,parts.length);
 assert.notEqual(alt.model.colors.body.hex,base.model.colors.body.hex);
 assert.ok(alt.model.parts.filter((p,i)=>p!==parts[i]).length>=4);
 alt.model.parts.forEach((p,i)=>{
  for(const k of ['name','bone','car','bot'])assert.equal(p[k],parts[i][k]);
 });
 const {w,h,m,profile,tick}=setup('titan',{bossTarget:v.id});
 assert.equal(w.fighters[1].variant,v.id);assert.equal(activeCinema(w).kind,'intro');
 tick(160);const f=w.fighters[1];f.armor=f.def.armor*.5;tick();
 assert.equal(activeCinema(w).kind,'phase');assert.equal(m.boss.phase,2);
 f.wreck(h);assert.equal(activeCinema(w).kind,'victory');tick(150);
 assert.equal(w.bout.winner,h);assert.ok(profile.records[v.id].altOwned);
 assert.ok(createProfile().records[v.id].altOwned);
 console.log('PASS geometry/rig, cinematic phases and persistent alternate award:',v.id);
}
for(const v of BOSS_VARIANTS)for(const event of v.events){
 storage.clear();
 const {w,h,profile,tick}=setup(event,{bossTarget:v.id});
 tick(160);finishMode(w,h,'Test victory');tick(150);
 const rec=profile.records[v.id];
 assert.ok(rec.altOwned);assert.ok(selection(profile).includes(v.id));
 rec.alt=true;profile.keep();
 assert.ok(createProfile().equip(v.id,{}).badges.alt);
 rec.alt=false;profile.keep();assert.equal(createProfile().records[v.id].alt,false);
 console.log('PASS alternate event victory, equip and original toggle:',v.id,event);
}
storage.clear();
const {w,h,m,profile,tick}=setup('patrol-endless');
tick(160);const p=m.patrol,labels=new Set(),routes=new Set();
for(let i=0;i<150;i++){
 planContract(w,m,p);labels.add(p.label);routes.add(JSON.stringify(p.stages.map(s=>s.target)));
 assert.ok(p.stages.length>=3&&p.stages.at(-1).kind==='extract');
 assert.ok(p.stages.every(s=>Number.isFinite(s.target.x+s.target.y+s.target.z)));
}
assert.equal(labels.size,8);assert.ok(routes.size>50);p.index=0;p.kind=p.stages[0].kind;p.target=p.stages[0].target;
// Use the actual objective ticks for many consecutive contracts, including intercept and hold stages.
for(let i=0;i<8;i++){
 const n=p.contract;
 for(let step=0;step<18&&p.contract===n;step++){
  h.armor=h.def.armor;
  if(p.kind==='intercept'){
   for(const f of w.fighters.slice(1))if(f.alive)f.wreck(h);
   if(p.kind==='intercept')tick(260);
  } else {
   for(const f of w.fighters.slice(1))Object.assign(f.body,{x:120,y:0,z:120});
   const seconds=p.stages[p.index].hold??0;
   for(let t=0;t<Math.ceil(seconds*60)+3&&p.contract===n;t++){
    Object.assign(h.body,p.target,{vx:0,vy:0,vz:0});tick();
   }
  }
 }
 assert.ok(p.contract>n,'contract must advance');
}
assert.equal(p.completed,8);assert.equal(profile.patrolCompleted,8);
assert.ok(profile.records.graveworm.altOwned);assert.equal(w.bout.phase,'fight');
m.elapsed=p.deadline;tick();assert.equal(p.failed,1);assert.equal(w.bout.phase,'fight');
finishMode(w,h,'Patrol shift complete');tick(150);assert.equal(w.bout.winner,h);
console.log('PASS 150 generated contracts, diverse reachable routes, eight successive completions, expiry and banking');
