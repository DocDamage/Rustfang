import assert from 'node:assert/strict';
import { ALL_IDS } from '../src/config/fighters.js';
import { BOSS_VARIANTS,CAST_VARIANTS,VARIANTS } from '../src/modes/variants.js';
import { CAST_VARIANT_PARTS } from '../src/vehicles/cast-variant-parts.js';
import { variantLook } from '../src/vehicles/boss-variants.js';
import { loadLook } from '../src/vehicles/roster.js';
import { createWorld,addFighter,stepWorld } from '../src/core/sim.js';
import { startBout } from '../src/core/line-up.js';
import { arenaPlan } from '../src/core/places.js';
import { EMPTY_YARD } from '../src/arena/plaza.js';
import { rulesFor } from '../src/modes/catalog.js';
import { createCommand } from '../src/core/input/actions.js';
import { createProfile,watchAwards } from '../src/core/profile.js';
import { selection } from '../src/story/progress.js';
import { finishMode } from '../src/core/bout.js';
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const KEY='rustfang.scrapbook.v1';
assert.deepEqual(new Set(VARIANTS.map(v=>v.id)),new Set(ALL_IDS));
assert.equal(BOSS_VARIANTS.length,6);
assert.equal(CAST_VARIANTS.length,19);

function play(id,event,win=true,storyCleared=false){
 const place=arenaPlan(EMPTY_YARD),w=createWorld(42,place),h=addFighter(w,id);
 const profile=createProfile();
 if(storyCleared)profile.storyCleared=true;
 watchAwards(w,profile);
 const rules=rulesFor(event);
 startBout(w,place,ALL_IDS.filter(v=>v!==id&&v!=='till').slice(0,rules.players-1),
   1,undefined,undefined,'hybrid',rules);
 const cmds=w.fighters.map(createCommand);
 for(let i=0;i<160;i++)stepWorld(w,cmds);
 finishMode(w,win?h:w.fighters[1],'Test result');
 for(let i=0;i<150;i++)stepWorld(w,cmds);
 return profile;
}
for(const v of CAST_VARIANTS){
 const base=await loadLook(v.id),alt=variantLook(v.id,base);
 assert.equal(base.model.parts.length,alt.model.parts.length);
 assert.notEqual(base.model.colors.body.hex,alt.model.colors.body.hex);
 const names=base.model.parts.map(p=>p.name);
 assert.ok(Object.keys(CAST_VARIANT_PARTS[v.id]).every(p=>names.includes(p)));
 assert.ok(alt.model.parts.filter((p,i)=>p!==base.model.parts[i]).length>=6);
 alt.model.parts.forEach((p,i)=>{
   for(const k of ['name','bone','car','bot'])assert.equal(p[k],base.model.parts[i][k]);
   assert.ok(p.shape.flat(3).every(s=>typeof s.kind==='string'));
 });
 storage.clear();
 const p=play(v.id,v.events[0],false,v.id==='till');
 assert.equal(p.records[v.id].altOwned,false);
 const won=play(v.id,v.events[0],true,v.id==='till');
 assert.equal(won.records[v.id].altOwned,true);
 assert.ok(selection(won).includes(v.id));
 const revived=createProfile();assert.ok(revived.records[v.id].altOwned);
 revived.records[v.id].alt=true;revived.keep();
 assert.ok(createProfile().equip(v.id,{}).badges.alt);
 revived.records[v.id].alt=false;revived.keep();
 assert.equal(createProfile().records[v.id].alt,false);
 storage.clear();
 if(v.id==='till') {
   const locked=play(v.id,v.events[0]);assert.equal(locked.records.till.altOwned,false);
   assert.equal(selection(locked).includes('till'),false);
   storage.clear();
 }
 for(let i=1;i<=3;i++){
  const p=play(v.id,'classic',true,v.id==='till');
  assert.equal(p.records[v.id].altOwned,i===3);
 }
 // Existing profiles migrate mastery wins immediately, with no new wins required.
 storage.set(KEY,JSON.stringify({storyCleared:v.id==='till',records:{[v.id]:{wins:3}}}));
 assert.equal(createProfile().records[v.id].altOwned,true);
 console.log('PASS geometry, defeat, mode award, mastery, old save, equip and restore:',v.id);
}
console.log('ALL',VARIANTS.length,'ROSTER ALTERNATES REGISTERED');
