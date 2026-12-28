import {createPose} from '../../src/render/crowd/pose.js';
import {perform} from '../../src/render/world/club-show.js';
import {H as STOREY} from '../../src/stages/crossroads/ny-rooms.js';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {registerWorldLoaders,coldWorld,worldByName} from '../../src/stages/world/registry.js';
import {loadElmWorld} from '../../src/stages/elm-city/world-data.js';
import {loadVegas} from '../../src/stages/vegas/map.js';
import {vegasWorld} from '../../src/stages/world/vegas.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../../src/core/sim.js';
import {createCommand,ACT} from '../../src/core/input/actions.js';
import {point,createClubSession} from '../../src/stages/clubs/session.js';
import {programs,moves} from '../../src/stages/clubs/program.js';

global.fetch=async url=>new Response(await readFile(url));
const storage=new Map();
global.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
const vegas=process.argv.includes('--vegas'),name='Downtown New Haven';
registerWorldLoaders(loadElmWorld);
if(vegas)await loadVegas();else await coldWorld(name)();
storage.set('rustfang.drivers.v1',JSON.stringify({next:2,active:'p1',slots:[
 {id:'original',name:'Player 1'},{id:'p1',name:'Guest Star'}]}));
storage.set('rustfang.tab.v1.original','0');
storage.set('rustfang.vegas.v1.original','{"cash":0}');
const p=vegas?vegasWorld('Vegas • Red Light District'):worldByName(name)();
const w=createWorld(901,p),h=addFighter(w,'hellblock'),s=w.clubs,cmd=createCommand();
const {horn:H,taunt:J,jump:R}=ACT;
function hit(...keys){for(const k of keys){cmd.pressed=k;stepWorld(w,[cmd]);cmd.pressed=0;}}
assert.equal(s.rooms.length,vegas?11:19);
assert.equal(new Set([...programs.values()].map(v=>v.steps.join(' '))).size,30);
const dances=new Set(),pose=createPose();
for(const a of s.rooms){
 const {D,title}=a.club,f=a.layout.floors?.[0]??a.layout;
 const at=(type,u,v,y=.07)=>{
  placeFighter(w,h,...point(a,u,v,y),a.angle+Math.PI);
  hit(H);
  assert.equal(s.target?.type,type,title+' '+JSON.stringify(s.target));
  assert.ok(s.panel);
 };
 const [x,z]=f.bars?.[0]??f.bar;
 const bar=()=>at('bar',f.island?0:x-Math.sign(x)*2.9,f.island?8.4:z);
 bar();
 const {script,story}=s.here;
 assert.equal(s.panel.name,script.host);
 const cash=s.cash;
 hit(J,H);assert.equal(s.panel.text,script.lore);hit(R);
 bar();hit(H,H,R);assert.equal(s.cash,cash);assert.ok(!s.panel);
 bar();h.turbo.value=0;hit(H,H);assert.equal(s.order.name,story.drink);
 s.tick(h,cmd,2.8,true);
 assert.equal(s.cash,cash-12);assert.ok(h.turbo.value>=36);hit(H);assert.equal(s.panel.tag,"Bartender");hit(R);
 bar();assert.ok(s.panel.text.includes(story.drink));hit(R);
 for(const j of [0,1]){
  const guest=()=>at('guest',j?-5.43:-4.19,D-(j?3.39:3.76));
  guest();assert.equal(s.panel.name,script.guests[j]);
  if(j)hit(J);hit(H,R);
  guest();assert.match(s.panel.text,/Welcome back/);assert.ok(s.panel.text.includes(story.drink));hit(R);
 }
 const [u,v,,d]=f.stages[0];
 for(let i=0;i<3;i++){
  at('stage',u,v+d/2-.3,.59);
  for(let t=0;t<i;t++)hit(J);
  hit(H);const q=s.show;
  assert.equal(q.name,story.shows[i]);assert.ok(q.steps.every(k=>moves[k]));
  const sequence=q.steps.join(' ');
  assert.ok(!dances.has(sequence));dances.add(sequence);
  for(let beat=0;beat<32;beat+=.25)for(const side of [-1,1]){
   perform(pose,{...q,beat},side<0,side);
   assert.ok(pose.hands.every(n=>n.on&&Number.isFinite(n.y)));
   assert.ok(pose.feet.every(n=>Number.isFinite(n.y)));
  }
  for(let k=0;k<4;k++){
   s.tick(h,cmd,((8*k+7)-q.beat)*60/q.bpm,true);hit(H,H);
  }
  s.tick(h,cmd,1,true);assert.equal(s.show,null);assert.equal(s.memory.best,4);hit(R);
 }
 assert.equal(s.cash,cash+33);
 const fresh=createClubSession(p);
 fresh.tick(h,cmd,.016,true);
 assert.deepEqual(fresh.memory,s.memory);
 assert.ok(fresh.memory.guests.every((v,j)=>v.choice===j&&v.visits===1));
 assert.equal(fresh.cash,s.cash);
 at('guest',-5.43,D-3.39);
 assert.match(s.panel.text,/Guest Star/);assert.match(s.panel.text,/Four for four/);
 hit(H);assert.equal(s.panel.text,script.aside);hit(R);
 bar();hit(J,H);assert.equal(s.order.name,story.drink);hit(R);
 for(const [level,deck] of (a.layout.floors??[]).entries()){
  if(!level)continue;
  const [bx,bz]=deck.bars[0];
  at('bar',bx+2.6,bz,level*STOREY+.05);
  assert.equal(s.here.level,level);
  hit(J,J,H);
  assert.equal(s.panel.choices.some(c=>c.label.includes('playbills')),deck.stages.length>0);hit(R);
 }
 if(a===s.rooms[0]){
  // Empty pockets. An abandoned order cannot spend money, and water is always available.
  const balance=s.cash;
  if(vegas)p.life.cash=0;else storage.set('rustfang.tab.v1.p1','0');
  bar();hit(H,H);assert.equal(s.panel.tag,'Short on cash');
  hit(H,J,J,J,H);s.tick(h,cmd,2.8,true);
  assert.equal(s.cash,0);assert.equal(s.memory.usual,3);hit(R);
  if(vegas)p.life.cash=balance;else storage.set('rustfang.tab.v1.p1',String(balance));
  for(const [n,cost] of [[1,7],[2,4]]){
   bar();const before=s.cash;hit(H);
   for(let k=0;k<n;k++)hit(J);
   hit(H);s.tick(h,cmd,2.8,true);assert.equal(s.cash,before-cost);hit(R);
  }
  bar();hit(H,H);assert.ok(s.order);
  s.tick(h,cmd,.02,false);assert.equal(s.panel,null);assert.equal(s.order,null);
  at('stage',u,v+d/2-.3,.59);hit(H,H);s.tick(h,cmd,60,true);
  assert.match(s.panel.text,/0\/4 cheers/);hit(R);
 }
 console.log(title,script.host,story.drink,'3/3');
}
assert.equal(storage.get('rustfang.tab.v1.original'),'0');
assert.equal(storage.get('rustfang.vegas.v1.original'),'{"cash":0}');
assert.equal(dances.size,s.rooms.length*3);
console.log('PASS',s.rooms.length);
