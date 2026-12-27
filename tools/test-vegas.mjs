import { createArenas } from '../src/core/arenas.js';
import { createMenuActions } from '../src/core/menu-actions.js';
import { createRounds } from '../src/core/rounds.js';
import { boothPages } from '../src/ui/booth-pages.js';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { wideOpen, wideStreets, widePath } from '../src/ai/wide-route.js';
import { createCrew } from '../src/ai/crew.js';
import { createWorld, addFighter, stepWorld, placeFighter, setPlace } from '../src/core/sim.js';
import { createCommand, ACT } from '../src/core/input/actions.js';
import { startBout, rivalsOf } from '../src/core/line-up.js';
import { tickReturns } from '../src/core/comeback.js';
import { worldNames, worldByName } from '../src/stages/world/registry.js';
import { vegasStarts } from '../src/stages/world/vegas.js';
import { openGround } from '../src/stages/world/plan.js';
import { groundAt } from '../src/physics/queries.js';
import { vegasView } from '../src/render/world/vegas-view.js';

const plan=worldByName('Las Vegas')(),streets=wideStreets(plan.colliders);
assert.equal(plan.plan.startDistricts.length,12);
let samples=0;
for(const road of plan.roads)for(let i=1;i<road.path.length;i++){
  const [x,z]=road.path[i-1],[X,Z]=road.path[i],n=Math.ceil(Math.hypot(X-x,Z-z)/2);
  for(let j=0;j<=n;j++){
    const u=x+(X-x)*j/n,v=z+(Z-z)*j/n;
    assert(wideOpen(streets,u,v),'blocked road at '+[u,v]);samples++;
  }
}
const spans=plan.parts.filter(a=>a.vegas?.kind==='bridge');
assert.equal(spans.length,11);
for(const {piece:{x,z}} of spans){
  assert.equal(groundAt(plan.colliders,x,z,3,0,.5,{}).y,0);
  let last=0;
  for(let d=-160;d<=160;d++){
    const y=groundAt(plan.colliders,x,z+d,15,0,.4,{}).y;
    assert(Math.abs(y-last)<.11);if(!d)assert.equal(y,10);last=y;
  }
}
console.log(samples,'clear road samples and',spans.length,'dual-level crossings');
for(const [x,z] of [[177,-305],[-173,-5520]])for(let d=-65;d<=65;d++){
  assert(wideOpen(streets,x,z+d),'blocked casino exit');
  assert(wideOpen(streets,x+d,z),'blocked casino aisle');
}
for(const detail of [true,false]){
  const g=new Group();vegasView(g,plan.parts,detail);
  const mesh=g.children[0];
  for(const a of Object.values(mesh.geometry.attributes))assert(a.array.every(Number.isFinite));
  console.log(detail?'near':'far',mesh.geometry.index.count/3,'triangles across all Vegas batches');
  mesh.geometry.dispose();mesh.material.dispose();
}
for(const [name,x,z] of vegasStarts){
  assert(worldNames().includes(name));
  const p=worldByName(name)(),world=createWorld(702,p);
  const f=addFighter(world,'hellblock'),cmd=createCommand();
  assert.equal(p.name,name);assert.equal(p.plan.startDistricts.length,1);
  assert.equal(world.dummies.length,3);assert(openGround(p,p.spawn.x,p.spawn.z,2));
  assert.equal(p.spawn.y,0);
  assert.equal(p.plan.starts.length,6);
  for(const [u,v] of p.plan.starts){
    assert(Math.hypot(u-x,v-z)<160,name);
    assert(openGround(p,u,v,2),name+' bad spawn '+[u,v]);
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
const w=createWorld(702,plan),driver=addFighter(w,'hellblock');
for(const kind of ['sign','casino','sphere','canopy','lamp','bridge','gantry']){
  const owner=plan.parts.find(a=>a.vegas?.kind===kind).ruin,s=owner.shapes[0];
  w.ruin.hurt(s.cx,(s.minY+s.maxY)/2,s.cz,3,owner.strength*2,driver);
  assert(owner.down&&owner.shapes.every(s=>w.colliders.list[s.index]!==s),kind);
}
console.log('Verified destruction and collision removal');
const drive=createWorld(10,worldByName('Las Vegas')()),car=addFighter(drive,'hellblock');
const cmd=createCommand();cmd.throttle=1;cmd.moveY=1;
for(const [x,z,to] of [[-780,3600,-7050],[3,3560,-7240]]){
  placeFighter(drive,car,x,0,z,Math.PI);
  let peak=0;
  for(let i=0;i<24000&&car.body.z>to;i++){
    stepWorld(drive,[cmd]);peak=Math.max(peak,car.body.y);
  }
  console.log('Drive',x,car.body.x,car.body.z,peak);
  assert(car.body.z<=to,'continuous drive');
  if(x<0)assert(peak>=10);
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
