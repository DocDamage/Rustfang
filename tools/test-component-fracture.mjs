import assert from 'node:assert/strict';
import {Group,Mesh,BoxGeometry,Raycaster,Vector3} from 'three';
import {createWorldPlan} from '../src/stages/world/plan.js';
import {unit} from '../src/stages/world/grift-kit.js';
import {createWorldRuin} from '../src/city/world-ruin.js';
import {castSegment} from '../src/physics/queries.js';
import {createEvents} from '../src/core/events.js';
import {createDebris,LIMIT} from '../src/physics/debris.js';
import {clipFractures} from '../src/render/world/fracture-clip.js';

for(const yaw of [-.52,0,Math.PI/2]){
  const p=createWorldPlan('test','test','test',{minX:-60,maxX:60,minZ:-60,maxZ:60},{heightAt:()=>0});
  p.coast=[];
  const wall=unit(p,10,12,'test wall',yaw);
  wall.box(0,0,20,1,0,9,0xabccdd);
  const world={place:p,colliders:p.colliders,events:createEvents(),tick:0};
  const debris=createDebris(world),api=createWorldRuin(world),o=wall.a.ruin;
  const ray=u=>{const [x,z]=wall.at(u,-3),[X,Z]=wall.at(u,3);return castSegment(p.colliders,x,4,z,X,4,Z);};
  assert(ray(3)<1);
  for(const u of [3,-3]){
    const [x,z]=wall.at(u,0);world.tick++;api.hurt(x,4,z,2.2,13);
    assert.equal(ray(u),1);assert(ray(0)<1);assert(!o.down);
    assert.equal(o.shapes.length,wall.a.boxes.length);
    assert(o.shapes.every(s=>api.byShape.get(s)===o));
  }
  const root=new Group(),mesh=new Mesh(new BoxGeometry(20,9,1));
  mesh.position.set(10,4.5,12);mesh.rotation.y=yaw;root.add(mesh);
  clipFractures(root,o.cuts);
  for(const u of [3,-3,0]){
    const [x,z]=wall.at(u,3);
    const rc=new Raycaster(new Vector3(x,4,z),new Vector3(-Math.sin(yaw),0,-Math.cos(yaw)));
    assert.equal(rc.intersectObject(mesh).length>0,u===0);
  }
  assert.equal(mesh.geometry.attributes.uv.count,mesh.geometry.attributes.position.count);
  const b=debris.pieces[0].body,start=b.position.y;
  let contacts=0;
  world.events.on('debrisContact',()=>contacts++);
  for(let i=0;i<180;i++)debris.tick(1/60);
  assert(b.position.y<start&&b.position.y>0);assert(contacts>0);
  for(let i=0;i<15;i++)debris.burst({x:i*3,y:6,z:-10});
  assert.equal(debris.pieces.length,LIMIT);
  debris.clear();assert.equal(debris.pieces.length,0);
  api.hurt(10,4,12,1,500);assert(o.down);
  for(let i=0;i<500;i++)debris.tick(1/60);
  assert.equal(debris.pieces.length,0);
  console.log('PASS two through-cuts, intact pier, mesh rays, impact and retirement at yaw',yaw);
}

{
  const p=createWorldPlan('post','post','test',{minX:-20,maxX:20,minZ:-20,maxZ:20},{heightAt:()=>0});
  p.coast=[];
  const pier=unit(p,0,0,'limestone pier',-.52);
  pier.box(0,0,2,2,0,14,0xbbbbbb);
  const world={place:p,colliders:p.colliders,events:createEvents(),time:0};
  const api=createWorldRuin(world);
  api.hurt(0,4,0,2.9,14);
  assert(pier.a.collision.some(s=>s.maxY===14));
  world.time=.4;api.tick();
  assert(pier.a.collision.length&&pier.a.collision.every(s=>s.maxY<4));
  assert(pier.a.boxes.every(b=>b.y1<4));
  console.log('PASS delayed loss of unsupported post, intact base');
}
