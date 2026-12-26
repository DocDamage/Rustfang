import assert from 'node:assert/strict';
import { createWorld,addFighter,stepWorld } from '../src/core/sim.js';
import { startBout } from '../src/core/line-up.js';
import { arenaPlan } from '../src/core/places.js';
import { EMPTY_YARD } from '../src/arena/plaza.js';
import { rulesFor } from '../src/modes/catalog.js';
import { CIRCUITS } from '../src/modes/circuits.js';
import { bossRivals } from '../src/modes/bosses.js';
import { record } from '../src/modes/state.js';
import { createCrew } from '../src/ai/crew.js';
import { createCommand } from '../src/core/input/actions.js';
const setup=(id,layout=EMPTY_YARD,overrides={})=>{
 const place=arenaPlan(layout),w=createWorld(2,place),h=addFighter(w,'hellblock'),r=rulesFor(id,overrides);
 const rivals=r.boss?bossRivals(h.def.id,r):['sawtooth','pallbearer','gallows','guttermaw','greasetrap'];
 startBout(w,place,rivals.slice(0,r.players-1),1,undefined,undefined,'hybrid',r);
 const cmds=w.fighters.map(createCommand),tick=(n=1)=>{for(let i=0;i<n;i++)stepWorld(w,cmds);};
 const move=(f,p)=>Object.assign(f.body,p,{vx:0,vy:0,vz:0});
 tick(160);return {w,h,m:w.bout.mode,tick,move};
};
for(const c of CIRCUITS){
 const {w,h,m,tick,move}=setup('death-race',c.layout,{players:2,goal:2});
 assert.equal(m.points.length,c.gates.length);
 assert.ok(w.place.parts.length>0);
 for(let lap=0;lap<2;lap++)for(const p of m.points){move(h,p);tick();}
 assert.equal(w.bout.winner,h);assert.ok(record(w,h).bestLap>0);
 console.log('PASS authored circuit, ordered gates and lap timing',c.name);
}
{
 const {w,h,m,tick,move}=setup('boss-rush');
 const ids=[];
 for(let i=0;i<5;i++){
  const f=w.fighters[1];ids.push(f.def.id);assert.equal(m.wave,i+1);
  assert.ok(f.armor>400);move(h,{x:0,y:0,z:0});move(f,{x:0,y:0,z:8});
  m.boss.until=w.time;tick();assert.equal(m.boss.state,'windup');
  const armor=h.armor; m.boss.until=w.time;tick();assert.equal(m.boss.state,'recover');assert.ok(h.armor<=armor);
  f.wreck(h);if(i<4)tick(260);
 }
 assert.equal(new Set(ids).size,5);assert.equal(w.bout.winner,h);
 console.log('PASS five distinct boss models, telegraphs, attacks, recovery, wave progression');
}
{
 const {w,h,m,tick,move}=setup('patrol');
 move(h,m.patrol.target);tick();assert.equal(m.patrol.kind,'intercept');
 w.fighters.slice(1).forEach(f=>f.wreck(h));assert.equal(m.patrol.kind,'recover');
 move(h,m.patrol.target);tick();assert.equal(m.patrol.kind,'secure');
 // Clear the intruders from the objective and hold the block.
 w.fighters.slice(1).forEach(f=>move(f,{x:120,y:0,z:120}));
 move(h,m.patrol.target);tick(750);assert.equal(m.patrol.kind,'extract');
 move(h,m.patrol.target);tick();assert.equal(w.bout.winner,h);
 console.log('PASS patrol: survey, intercept, recovery, secure, extraction');
}
{
 const {w,h,m,tick}=setup('sandbox');
 assert.equal(w.fighters.length,1);assert.ok(m.peaceful);
 const item=w.props.sandboxPlace('bus',5,0,5,0);assert.ok(item.shape);
 w.props.sandboxClear();assert.equal(item.shape,null);assert.equal(item.home,null);
 h.wreck(null);tick(260);assert.ok(h.alive);assert.equal(h.lives,99);
 console.log('PASS sandbox physical object placement, clear and respawn');
}

for(const c of CIRCUITS){
 const place=arenaPlan(c.layout),w=createWorld(2,place);
 addFighter(w,'hellblock');
 startBout(w,place,['sawtooth'],1,undefined,undefined,'hybrid',rulesFor('death-race',{players:2,goal:1}));
 const crew=createCrew(w,w.fighters,1);
 for(let i=0;i<18000&&w.bout.phase!=='over';i++){crew.think();stepWorld(w,crew.commands);}
 assert.equal(w.bout.mode.result,'Finish line');
 assert.equal(w.bout.mode.stats.get(w.bout.winner).checkpoint,c.gates.length);
 console.log('PASS continuous AI driving, no teleports',c.name,w.time.toFixed(1)+'s');
}
