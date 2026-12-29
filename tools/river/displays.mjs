import assert from 'node:assert/strict';
import {Group} from 'three';
import {installDisplays} from '../../src/render/world/river-displays.js';
import {concert} from '../../src/stages/river/concert.js';
import {casino} from '../../src/stages/river/casino.js';
import {places} from '../../src/stages/river/places.js';
import {site} from '../../src/stages/elm-city/region/kit.js';
import {createColliders} from '../../src/physics/colliders.js';
import {coastMesh} from '../../src/render/world/coast-view.js';

const records=[];
const ctx={
 createLinearGradient(){return {addColorStop(){}};},fillText(t){records.push(t);},
 arc(){},stroke(){},fillRect(){},save(){},beginPath(){},rect(){},clip(){},translate(){},
 rotate(){},strokeRect(){},restore(){}
};
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const p={coast:[],colliders:createColliders(85000,{heightAt:()=>1})};
for(const o of places.slice(2)){
 const b=site(p,o.x,o.z,o.yaw);
 b.a.destination=o;
 (['sun','fox'].includes(o.kind)?casino:concert)(p,o,b);
}
const group=new Group(),world={time:73.25,fighters:[{kills:2,alive:true},{kills:1,alive:false}]};
installDisplays(group,p.coast,world);
assert.equal(group.children.length,14);
const boards=group.children.filter(m=>m.userData.riverDisplay);
assert.equal(boards.length,14);
for(const m of boards){
 const a=p.coast.find(a=>a.destination?.name===m.userData.riverDisplay);
 const faces=(a.cabinets?144:0)+(a.concertRig?1:0)+(a.destination.kind==='arena'?4:0);
 assert.equal(m.geometry.index.count,faces*6);
 for(const key of ['position','uv','normal'])assert(m.geometry.attributes[key].array.every(Number.isFinite));
 const mesh=coastMesh([a],true);
 assert(mesh.attributes.position.array.every(Number.isFinite));
 mesh.dispose();
}
assert.equal(records.filter(t=>t==='01:13').length,2);
assert.equal(records.filter(t=>t==='3').length,2);
assert(records.includes('GREAT CEDAR')&&records.includes('WOLF DEN'));
const versions=()=>boards.map(m=>m.material.map.version);
const still=versions();group.userData.riverTick();assert.deepEqual(versions(),still);
records.length=0;world.time+=1;world.fighters[1].alive=true;world.fighters[1].kills++;
group.userData.riverTick();
assert(versions().every((v,i)=>v===still[i]+1));
assert.equal(records.filter(t=>t==='01:14').length,2);
assert.equal(records.filter(t=>t==='4').length,2);
assert.equal(records.filter(t=>t==='2').length,2);
console.log(
  'PASS 14 venue batches, 14 LED stages, 288 cabinet faces, three four-sided displays, live counters and pause');
