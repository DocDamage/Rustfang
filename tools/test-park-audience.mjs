// No city assets required. Exercise profile reload, window interactions and live crowd events.
import assert from 'node:assert/strict';
import {Group,ShaderLib} from 'three';
import {ACT,createCommand} from '../src/core/input/actions.js';
import {boxOffice} from '../src/stages/sports/box-office.js';
import {at,newYork} from '../src/stages/sports/grounds.js';
import {createTeamMatch,tickTeam} from '../src/stages/sports/matches/match.js';
import {controller} from './team-controls.mjs';
import {audience,respond} from '../src/render/sports/parks/crowd.js';

globalThis.location={hash:"",replace(hash){this.hash=hash;}};
const sites=newYork.filter(a=>a.outer).map(site=>({...site,windows:[-1,1].map(s=>({
 x:7.6*s,z:site.outer+.8,y:3,entry:s>0,host:{}
}))}));
const player={alive:true},plan={sports:sites,life:{cash:9,saves:0,save(){this.saves++;}}};
let desk=boxOffice(plan);
const buy=()=>desk.buy({pressed:ACT.horn});
for(const a of sites){
 const gate={...a,yaw:a.yaw+a.side*Math.PI/2},[sale,entry]=a.windows;
 function walk(w,d=4){
  const [x,z]=at(gate,w.x,w.z+d);player.body={x,y:w.y,z};
  return desk.visit(player,true);
 }
 assert.equal(walk(entry),a);assert(!desk.has(a));assert(!buy());
 assert.equal(walk(sale,-2),null);assert(!buy());
 sale.host.ruin={down:true};assert.equal(walk(sale),null);delete sale.host.ruin;
 assert.equal(walk(sale),a);assert(buy());assert(!desk.confirm);assert.equal(desk.balance,9);
 plan.life.cash=19;buy();assert(desk.confirm);
 desk.buy({pressed:ACT.jump});assert.equal(desk.balance,19);assert(!desk.confirm);
 buy();walk(sale,8);walk(sale);assert(!desk.confirm);
 buy();assert(desk.confirm);buy();assert(desk.has(a));assert.equal(desk.balance,9);
 assert(!buy());assert.equal(desk.balance,9);
}
assert.equal(plan.life.saves,3);
// Save and reload when local storage is unavailable, using the address store.
desk=boxOffice(plan);
assert(sites.every(a=>desk.has(a)));
console.log('Three ticket counters • prices, window direction, cancellation, damage, duplicate charges OK');
for(const sport of ['basketball','soccer','football','baseball','softball','tennis','pickleball']){
 const site={title:'Ground',sport,name:'Ground',plate:30},m=createTeamMatch(site,9);
 const group=new Group(),state={match:m,here:site,active:true};
 audience(group,site,[false,true].map(far=>({x:1,y:2,z:3,seat:true,angle:0,h:1,far,
  skin:0xdfaf90,shirt:0xafcecf,seed:far?.73:.3})));
 const crowd=group.children[0];
 // The shader and the JS simulation must reference the same live signal for both tiers.
 for(const mesh of crowd.children){
  const shader={uniforms:{},vertexShader:ShaderLib.basic.vertexShader};
  mesh.material.onBeforeCompile(shader);
  assert.match(shader.vertexShader,/uniform vec4 reaction;/);
  assert.match(shader.vertexShader,/float applaud=/);
  assert.equal(shader.uniforms.reaction.value,crowd.userData.pulse);
 }
 let event,home=false,away=false;
 for(let i=0;i<600000&&!m.final;i++){
  tickTeam(m,controller(m,i),1/60);
  if(m.crowdCue&&event!==m.crowdCue){
   event=m.crowdCue;respond(crowd,state,i/60);
   assert.equal(crowd.userData.pulse.z,event.side);
   assert.equal(crowd.userData.pulse.w,event.force);
   assert.equal(crowd.userData.pulse.y,0);
   if(event.side===0)home=true;
   if(event.side===1)away=true;
  }
 }
 assert(m.final&&home&&away,sport);
 assert.equal(m.crowdCue.side,m.winner);
 for(let i=0;i<42;i++)tickTeam(m,createCommand(),1/60);
 respond(crowd,state,0);assert(Math.abs(crowd.userData.pulse.y-.7)<.001);
 respond(crowd,null,0);assert.equal(crowd.userData.pulse.w,0);
 console.log(sport,'• home, away, final and teardown OK');
}
