import assert from 'node:assert/strict';
import {createWorldPlan,addFootprint} from '../src/stages/world/plan.js';
import {createWorldRuin} from '../src/city/world-ruin.js';
import {castSegment} from '../src/physics/queries.js';
import {resolveWalls} from '../src/physics/walls.js';
import {buildingMesh} from '../src/render/world/architecture.js';
import {cityMesh} from '../src/render/world/nyc.js';
import {Group} from 'three';

for(const theme of ['nyc','rio','elm']){
  const p=createWorldPlan(theme,theme,theme,{minX:-60,maxX:60,minZ:-60,maxZ:60},{heightAt:()=>0});
  p.coast=[];
  if(theme==='elm')p.geo={regionalData:{}};else p[theme]={};
  const ring=[[-7,0],[7,0],[7,14],[-7,14],[-7,0]];
  addFootprint(p,[11,0,12,1,[[ring]]]);
  const events=[],w={place:p,colliders:p.colliders,time:0,events:{emit:(key,data)=>events.push([key,data])}};
  const api=createWorldRuin(w),set=p.colliders,s=p.structures[0],o=s.ruin;
  const ray=(x,y)=>castSegment(set,x,y,-3,x,y,4);
  const original=o.shapes[0];
  assert(ray(0,1)<1);
  api.hurt(0,1.4,0,3.25,14,null);
  assert(s.shell&&!o.down&&!api.byShape.has(original));
  assert.equal(ray(0,1),1);
  assert(ray(0,8)<1&&ray(6,1)<1);
  const body={radius:1.05,axle:1.5,height:2,step:.3,wall:{hit:false},yaw:0,x:0,y:0,vx:0,vz:10};
  for(let i=-4;i<=4;i+=.25){body.z=i;resolveWalls(set,body);assert(!body.wall.hit);}
  body.x=6;body.z=-1;resolveWalls(set,body);assert(body.wall.hit);
  const remaining=o.health;
  api.hurt(0,1,0,.2,18,null);assert.equal(o.health,remaining);
  w.time=.4;api.tick();assert(ray(0,8)<1);
  const g=new Group();
  if(theme==='nyc')cityMesh(g,[s],true);
  const m=theme==='nyc'?g.children[0].geometry:buildingMesh([s]);
  assert(m.attributes.position.array.every(Number.isFinite));
  // Sever both piers. The lintel remains briefly, then loses support.
  api.hurt(-5,1,0,4,14,null);api.hurt(5,1,0,4,14,null);
  assert(ray(0,8)<1);
  w.time=.8;api.tick();
  assert(events.some(e=>e[0]==='wallFalls'));
  assert.equal(ray(0,8),1);assert(!o.down);
  assert(castSegment(set,0,2,12,0,2,16)<1);
  for(const a of o.shapes)assert(set.list[a.index]===a&&api.byShape.get(a)===o);
  for(const [x,z] of [[-7,7],[7,7],[0,14]])api.hurt(x,1,z,8,13,null);
  assert(o.health>0&&!o.down);
  w.time=1.2;api.tick();assert(o.down);
  assert(o.debris.length>0);
  assert(o.shapes.every(a=>set.list[a.index]!==a&&!api.byShape.has(a)));
  console.log('PASS',theme,'vehicle opening, surviving piers, unsupported lintel, perimeter failure, rubble');
}
