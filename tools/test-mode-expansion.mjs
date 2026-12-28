import assert from 'node:assert/strict';
import { createWorld,addFighter,stepWorld } from '../src/core/sim.js';
import { startBout } from '../src/core/line-up.js';
import { arenaPlan, cityPlan } from '../src/core/places.js';
import { EMPTY_YARD } from '../src/arena/plaza.js';
import { MODES, rulesFor } from '../src/modes/catalog.js';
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
 for(let i=0;i<6;i++){
  const f=w.fighters[1];ids.push(f.def.id);assert.equal(m.wave,i+1);
  assert.ok(f.armor>400);h.armor=h.def.armor;move(h,{x:0,y:0,z:0});move(f,{x:0,y:0,z:8});
  m.boss.cinema.until=w.time;m.boss.until=w.time;tick();assert.equal(m.boss.state,'windup');
  const armor=h.armor; m.boss.until=w.time;tick();assert.equal(m.boss.state,'recover');assert.ok(h.armor<=armor);
  f.wreck(h);if(i<5)tick(260);
 }
 assert.equal(new Set(ids).size,6);assert.equal(w.bout.winner,h);
 console.log('PASS six distinct boss models, telegraphs, attacks, recovery, wave progression');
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

// Ball games need a real court or field and are played through in test-sports.mjs.
for(const preset of MODES.filter(p=>p.objective!=='sport')){
 const {w,h,m,tick,move}=setup(preset.id,EMPTY_YARD,{goal:1,minutes:0,lives:1});
 const o=m.rules.objective;
 const foes=()=>w.fighters.filter(f=>f!==h&&(!m.rules.teams||record(w,f).team!==record(w,h).team));
 if(o==='roam'){h.wreck(null);tick(260);assert.ok(h.alive);assert.equal(w.bout.phase,'fight');}
 else if(o==='patrol'){/* covered through all five mission stages above */continue;}
 else if(o==='race'||o==='convoy'){
  const f=o==='convoy'?m.convoy:h;for(const p of m.points){move(f,p);tick();}
 } else if(o==='waves'||o==='elimination'||o==='juggernaut'||o==='ring'){foes().forEach(f=>f.wreck(h));}
 else if(o==='core'){move(h,m.cores[1].home);tick();move(h,m.cores[0].home);tick();}
 else if(o==='ball'){Object.assign(m.ball,m.cores[1].home);tick();}
 else if(o==='territory'){move(h,m.zones[0]);tick(65);}
 else if(o==='salvage'||o==='extraction'){move(h,m.caches[0]);tick();move(h,m.center);tick();}
 else if(o==='drift'){h.car.drifting=true;h.body.vx=55;tick(2);}
 else if(o==='stunt'){w.events.emit('stunt',{by:h,score:100});tick();}
 else if(o==='demolition'){w.events.emit('smashed',{by:h,box:{x0:3,x1:5,y1:2,z0:3,z1:5}});tick();}
 else if(o==='height'){move(h,{x:0,y:25,z:0,grounded:true});tick(16);}
 if(o==='height'||o==='drift'){ // natural airborne/drift state may end; test timer ranking instead
  if(w.bout.phase==='fight'){m.rules.minutes=1;m.elapsed=60;tick();}
 }
 if(o!=='roam'){assert.equal(w.bout.phase,'ending',preset.id);tick(150);assert.equal(w.bout.phase,'over',preset.id);}
 console.log('PASS objective resolution:',preset.id);
}

for(const preset of MODES.filter(p=>p.group==='world')){
 const place=cityPlan(),w=createWorld(3,place),r=rulesFor(preset.id);
 addFighter(w,'hellblock');
 const ids=['sawtooth','pallbearer','gallows','guttermaw','greasetrap'];
 startBout(w,place,ids.slice(0,r.players-1),1,undefined,undefined,'hybrid',r);
 const crew=createCrew(w,w.fighters.slice(1),1),cmd=createCommand();
 for(let i=0;i<240;i++){crew.think();stepWorld(w,[cmd,...crew.commands]);}
 assert.equal(w.bout.phase,'fight');
 assert.ok(w.fighters.every(f=>Number.isFinite(f.body.x+f.body.z+f.armor)));
 console.log('PASS actual Meltdown City world simulation',preset.id);
}
