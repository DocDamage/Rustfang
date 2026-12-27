import { createArenas } from '../src/core/arenas.js';
import { createMenuActions } from '../src/core/menu-actions.js';
import { createRounds } from '../src/core/rounds.js';
import { boothPages } from '../src/ui/booth-pages.js';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { wideStreets, widePath } from '../src/ai/wide-route.js';
import { createCrew } from '../src/ai/crew.js';
import { createWorld, addFighter, stepWorld, placeFighter, setPlace } from '../src/core/sim.js';
import { createCommand, ACT } from '../src/core/input/actions.js';
import { startBout, rivalsOf } from '../src/core/line-up.js';
import { tickReturns } from '../src/core/comeback.js';
import { worldNames, worldByName } from '../src/stages/world/registry.js';
import { vegasStarts } from '../src/stages/world/vegas.js';
import { openGround } from '../src/stages/world/plan.js';
import { groundAt } from '../src/physics/queries.js';
import { loadVegas, vegasMap, bounds } from '../src/stages/vegas/map.js';
import { neighborhood } from '../src/stages/vegas/life.js';
import { drawVegas } from '../src/render/world/vegas-city.js';

await loadVegas();
assert.equal((bounds.maxX-bounds.minX)*(bounds.maxZ-bounds.minZ),118750000);
const data=vegasMap();
assert.equal(data.buildings.length,44268);
assert.equal(data.roads.length,53889);
assert.equal(data.roads.filter(r=>r.layer).length,729);
const store=new Map();
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
function practice(){
  const p=worldByName('Las Vegas')(),w=createWorld(702,p),f=addFighter(w,'hellblock');
  const {land}=p.colliders,{life}=p,cmd=createCommand();
  assert.equal(w.ruin.byShape.size,p.colliders.list.length);
  assert.equal(p.blocks.centers.length,44267);
  assert(p.structures.length<500);
  const structure=id=>p.blocks.get(data.buildings.findIndex(a=>a[0]===id));
  assert.equal(p.plan.startDistricts.length,vegasStarts.length);
  assert(p.spawn.y>90&&p.spawn.y<95);
  assert.equal(structure(27858544).shapes.length,16);
  assert.equal(structure(976405284).levelSource,'published');
  const sign=p.parts.find(a=>a.kind==='welcome');
  assert(Math.abs(Math.hypot(sign.piece.x-903,sign.piece.z+961)-4454)<5);
  const at=t=>placeFighter(w,f,t.x,land.heightAt(t.x,t.z),t.z,0);
  function press(key){cmd.pressed=key;stepWorld(w,[cmd]);cmd.pressed=0;}
  press(ACT.horn);assert(life.job);
  assert.equal(neighborhood(p).job.name,life.job.name);
  at(life.job);press(ACT.horn);
  assert.equal(life.cash,105);assert.equal(life.done,1);
  for(const type of ['food','repair','home']){
    press(ACT.taunt);assert.equal(life.target.type,type);at(life.target);
    f.turbo.value=15;f.armor=20;
    const before=life.minutes;press(ACT.horn);
    if(type!=='food')assert.equal(f.armor,f.def.armor);
    if(type!=='repair')assert.equal(f.turbo.value,100);
    if(type==='home')assert(Math.abs((life.minutes-before+1440)%1440-480)<.1);
  }
  assert.equal(neighborhood(p).cash,71);
  console.log('Roadside stops and saved courier, food, repair and home checks passed',life.stops.length);
  at(p.spawn);f.yaw=p.spawn.yaw;cmd.throttle=1;
  for(let i=0;i<240;i++)stepWorld(w,[cmd]);
  assert(Math.hypot(f.body.x-p.spawn.x,f.body.z-p.spawn.z)>10);
  const street=wideStreets(w.colliders);
  const {x,y,z}=p.spawn;
  widePath(street,x,z,x+3,z+20);street.cache.set('sentinel',1);
  w.ruin.hurt(x,y,z,7,210,f);
  assert(land.heightAt(x,z)<y-1);assert.equal(land.terrain(x,z),y);
  widePath(street,x,z,x+3,z+20);assert(!street.cache.has('sentinel'));
  const view=new Group();
  const visit=t=>{
    view.clear();
    p.blocks.trim(true);
    p.colliders.ensureArea(t.x-500,t.z-500,t.x+500,t.z+500);
    const close=o=>!o.ruin.down&&Math.hypot(o.ruin.box.x0-t.x,o.ruin.box.z0-t.z)<490;
    drawVegas(view,{structures:p.structures.filter(close),parts:p.parts.filter(close)},true);
  };
  function demolish(o,radius=.6){
    assert(o&&!o.down);
    // After a breach, hit another solid section. Shooting the same hole must not damage the shell.
    const strike=()=>{
      const s=o.object.walls?o.shapes.at(-1):o.shapes[0];
      const [x,z]=s.rings?s.rings[0][0]:[s.cx,s.cz];
      w.ruin.hurt(x,(s.minY+s.maxY)/2,z,radius,o.strength*.36,f);
    };
    strike();assert.equal(o.stage,1);
    strike();assert.equal(o.stage,2);
    strike();assert(o.down&&o.shapes.every(s=>p.colliders.list[s.index]!==s));
  }
  const pump=p.parts.find(a=>a.kind==='jets');
  demolish(pump.ruin);visit(p.spawn);
  visit({x:4065,z:-2083});visit(p.spawn);
  assert(pump.ruin.down&&land.heightAt(x,z)<y-1);
  let triangles=0;
  view.traverse(o=>{
    const a=o.geometry?.attributes.position;
    if(a){assert(a.array.every(Number.isFinite));triangles+=o.geometry.index.count/3;}
  });
  assert(triangles>10000);
  for(const id of [27831699,27858544,976405284,135457469,543633658])demolish(structure(id).ruin);
  for(const kind of ['welcome','wheel','canopy','traffic_signals','bench','waste_basket','street_lamp',
    'bus_stop','fountain','nightArch','nightPalm','nightValet']){
    const part=p.parts.find(a=>a.kind===kind&&!a.ruin.down);
    // A 60 cm strike completely consumes the 55 cm wide basket. Verify both full and partial hits.
    if(kind==='waste_basket'){
      const bin=p.parts.find(a=>a.kind===kind&&!a.ruin.down&&a!==part);
      w.ruin.hurt(bin.piece.x,bin.y+.5,bin.piece.z,.6,bin.ruin.strength*.36,f);
      assert(bin.ruin.down);
    }
    demolish(part.ruin,kind==='waste_basket'?.2:.6);
  }
  visit(life.home);demolish(p.structures.find(s=>s.house).ruin);demolish(p.trees.find(t=>!t.ruin.down).ruin);
  const spans=p.parts.filter(a=>a.kind==='deck');
  const span=spans.find(a=>!a.road.walk&&a.a[1]>land.heightAt(a.a[0],a.a[2])+5);
  const {x:u,z:v}=span.piece,top=(span.a[1]+span.b[1])/2;
  assert(Math.abs(groundAt(p.colliders,u,v,top,.1,.1,{}).y-top)<.15);
  const other=spans[spans.indexOf(span)+1];
  demolish(span.ruin);assert(!other.ruin.down);
  console.log('Damage, collision removal, persistent craters, re-streaming and bridge checks passed',
    w.ruin.owners.length,'owners',spans.length,'spans',triangles,'triangles');
}
practice();

for(const [name,x,z] of vegasStarts){
  assert(worldNames().includes(name));
  const p=worldByName(name)(),world=createWorld(702,p);
  const f=addFighter(world,'hellblock'),cmd=createCommand();
  assert.equal(p.name,name);assert.equal(p.plan.startDistricts.length,1);
  assert.equal(world.dummies.length,3);
  assert.equal(p.plan.starts.length,6);
  for(const [u,v] of p.plan.starts){
    assert(Math.hypot(u-x,v-z)<310,name);assert(openGround(p,u,v,2),name);
  }
  startBout(world,p,rivalsOf('hellblock'),1);
  assert.equal(world.fighters.length,6);
  const crew=createCrew(world,world.fighters.slice(1),1),commands=[cmd,...crew.commands];
  const [a,b]=p.plan.starts;
  assert(widePath(wideStreets(p.colliders),a[0],a[1],b[0],b[1]).length>1,name+' no AI path');
  for(let j=0;j<300;j++){
    cmd.held=ACT.gun;cmd.pressed=j===182?ACT.transform:0;
    crew.think();stepWorld(world,commands);
  }
  for(const {body} of world.fighters)assert([body.x,body.y,body.z].every(Number.isFinite));
  assert.equal(f.form,'robot');
  const rival=world.fighters[1];
  Object.assign(rival,{alive:false,backAt:0,lives:2});
  tickReturns(world);assert(rival.alive&&Number.isFinite(rival.body.y));
  console.log(name,'passed',world.tick,'ticks',f.form);
}
// Check the same button actions a player uses in the booth.
const world = createWorld(67);
const player = addFighter(world, 'hellblock');
const match = {
  player, world, choose() {},
  go: place => setPlace(world, place),
  fight: (place, level, bots, story, rule) => startBout(world, place, ['tombhaul'], level, undefined, undefined, rule),
};
const arenas = createArenas(match);
const rounds = createRounds(match, arenas);
const act = createMenuActions({}, match, arenas, {}, rounds, {
  begin: mode => mode === 'fight' ? rounds.fight() : rounds.practise(),
});
let page;
const nav = { open(name) { page = name; }, back() { page = ''; }, redraw() {} };
const pages = boothPages(act, nav, {}, {});
function select(from, name) {
  pages[from]().rows.find(row => row.label === 'Arena').press();
  pages[page]().rows.find(row => row.label === name).press();
  assert.equal(page, '');
  assert.equal(rounds.arena, name);
}

select('training','Las Vegas');
await pages.training().rows[0].press();
assert.equal(world.place.name,'Las Vegas');
assert.equal(world.dummies.length,3);
select('setup','Vegas • Fremont');
await pages.setup().rows[0].press();
assert.equal(world.place.name,'Vegas • Fremont');
assert.deepEqual(world.bout.stageStarts,world.place.plan.starts);
console.log('Arena selector passed in Practice and Quick Match');
