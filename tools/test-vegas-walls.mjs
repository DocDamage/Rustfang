// Exhaust the real wall list without retaining a damaged copy of the whole city in one round.
import assert from 'node:assert/strict';
import { createWorld,addFighter } from '../src/core/sim.js';
import { loadVegas } from '../src/stages/vegas/map.js';
import { vegasWorld } from '../src/stages/world/vegas.js';
import { facets,cutWall,wallPoint } from '../src/stages/vegas/walls.js';
import { castSegment } from '../src/physics/queries.js';
import { resolveWalls } from '../src/physics/walls.js';

await loadVegas();
const p=vegasWorld(),world=createWorld(73,p),player=addFighter(world,'hellblock');
const {blocks,colliders:set,vegas}=p;
const {byShape}=world.ruin;
blocks.trim(true);
const initial=set.list.length;
let count=0,inner=0,n=0;
const sources={};
for(const [i] of blocks.centers){
  const s=blocks.get(i);
  sources[s.levelSource]=(sources[s.levelSource]??0)+1;
  if(s.icon==='paris')continue;
  const walls=facets(s);
  if(!s.curved)inner+=walls.length-s.polygons[0][0].length+1;
  for(const wall of walls){
    const [x,y,z]=wallPoint(wall,.5,(wall.low+wall.high)/2);
    assert(Number.isFinite(x+y+z));
    assert(cutWall(wall,x,y,z,2),String(s.id));
    assert(!wall.panes.some(a=>a.u<.5&&a.v>.5&&a.y<y&&a.Y>y));
    count++;
  }
  if(++n%100===0)blocks.trim(true);
}
blocks.trim(true);
assert.equal(set.list.length,initial);
assert(inner>0&&sources.lidar>42000);
console.log(count,'wall facets, including',inner,'courtyard edges.',sources);
const id=vegas.buildings.findIndex(b=>b[0]===1038023891);
const hall=blocks.get(id),o=hall.ruin,original=hall.outline;
const z=3098,x=156.7,y=set.land.terrain(x,z);
const hit=(X,Y,Z,power,r=4)=>world.ruin.hurt(X,Y,Z,r,power,player);
const ray=(a,b,h)=>castSegment(set,a,h,z,b,h,z);
assert(ray(151,164,y+1)<1);
hit(x,y+1.45,z,38);
assert(!o.down&&!byShape.has(original));
assert.equal(ray(151,164,y+1),1);
assert(ray(151,164,y+10)<1);
assert(ray(222,232,y+1)<1);
const health=o.health;
hit(x,y+1.45,z,38,.6);
assert.equal(o.health,health);
const body={radius:1.05,axle:1.5,height:2,step:.3,wall:{hit:false},yaw:Math.PI/2,z,y,vx:20,vz:0};
for(let i=151;i<165;i+=.25){
  body.x=i;resolveWalls(set,body);assert.equal(body.wall.hit,false);
}
blocks.trim(true);
assert.equal(blocks.get(id),hall);
assert.equal(ray(151,164,y+1),1);
hit(x,y+10,z,29,2.4);
assert.equal(ray(151,164,y+10),1);
assert(ray(222,232,y+1)<1);
for(const a of o.shapes){
  assert.equal(set.list[a.index],a);assert.equal(byShape.get(a),o);
}
const rear=o.shapes.find(a=>a.cx>226&&a.minY<y+1);
const driver={form:player.form,body:{x:225,y,z,radius:1,axle:1.25,wall:{shape:rear,nx:-1,nz:0,speed:19,hit:true}}};
assert(world.ruin.ram(driver,driver.body.wall,19,0));
assert.equal(ray(222,232,y+1),1);
assert(!o.down);
hit(192,y+3,3115,1000);
assert(o.down);
for(const a of o.shapes)assert(!byShape.has(a)&&set.list[a.index]!==a);
assert(set.list.every((a,i)=>a.index===i));
console.log('PASS projectile, car passage, upper and rear breaches, return, ram, collapse and cleanup');
