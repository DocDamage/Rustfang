import assert from 'node:assert/strict';
import {World,Body,Box,Vec3} from '../src/vendor/cannon-es/cannon-es.js';
import {advanceDebris} from '../src/physics/continuous.js';
import {surfaceShape,installSurfaceContacts} from '../src/physics/fragment-surface.js';
import {BoxGeometry,TorusGeometry} from 'three';

const mesh=g=>surfaceShape(g.toNonIndexed().attributes.position.array);
for(const detailed of [false,true])for(const obstacle of ['wall','rim','opening']){
  const sim=new World();
  installSurfaceContacts(sim);
  const wall=obstacle==='wall';
  const target=new Body({mass:0,shape:wall?new Box(new Vec3(6,6,.01)):mesh(new TorusGeometry(2,.35,12,24))});
  if(wall)target.quaternion.setFromAxisAngle(new Vec3(0,1,0),.24);
  const shot=new Body({mass:1,position:new Vec3(obstacle==='rim'?2:0,0,4),
    velocity:new Vec3(0,0,-600),shape:detailed?mesh(new BoxGeometry(.12,.12,.12)):new Box(new Vec3(.06,.06,.06))});
  sim.addBody(target);sim.addBody(shot);
  let hits=0;shot.addEventListener('collide',()=>hits++);
  advanceDebris(sim,1/60);
  console.log(detailed?'triangle':'box',obstacle,hits,shot.position.z);
  if(obstacle==='opening')assert(!hits&&shot.position.z< -5);
  else {
    const distance=target.pointToLocalFrame(shot.position).z;
    console.log('surface distance',distance);assert(hits&&distance>0);
  }
}

// Exercise the actual game proxy collector outside the initial 6 m island.
import {createRing} from './ring.mjs';
import {addBlock} from '../src/physics/colliders.js';
{
  const {world}=createRing({gap:30});
  addBlock(world.colliders,{x:0,z:8,y0:0,y1:6,hx:3,hz:.01});
  world.debris.burst({x:0,y:3,z:0,hx:.08,hy:.08,hz:.08});
  const {body}=world.debris.pieces[0];
  body.velocity.set(0,0,960);
  body.angularVelocity.set(0,0,0);
  world.debris.tick(1/60);
  assert(body.position.z<8&&body.position.z>5,body.position.z);
  console.log('PASS game debris stops beyond spawn island',body.position.z);
}
