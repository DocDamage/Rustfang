import assert from 'node:assert/strict';
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three';
import {buildDriver} from '../src/drivers/rig.js';
import {poseDriver,presentDriverGun} from '../src/drivers/motion.js';
import {activeBore} from '../src/drivers/muzzle-pose.js';
import {DRIVERS} from '../src/drivers/roster.js';
import {loadout} from '../src/drivers/kit.js';
import {createFighter} from '../src/core/fighter.js';
import {FIGHTERS} from '../src/config/fighters.js';

const shape=new Mesh(undefined,new MeshBasicMaterial({side:DoubleSide}));
const ray=new Raycaster(),targets=[],start=new Vector3(),forward=new Vector3(0,0,-1);
const drift=new Vector3(),point=new Vector3(),scope=new Vector3(),at=new Vector3();
const world={x:0,y:0,z:0,yaw:0,moved:0};
const results=[];
const degrees=(a,b)=>Math.acos(Math.max(-1,Math.min(1,a.dot(b))))*180/Math.PI;

function socketContacts(geometry,[x,y,z],axis=[0,0,1]){
  shape.geometry=geometry;
  const offsets=[0,.008,.014,.021,.033,.045,.064];
  const nearest=[];
  const clear=[];
  if(axis?.[2]!==1)forward.set(...axis).multiplyScalar(-1).normalize();else forward.set(0,0,-1);
  for(const r of offsets)for(let i=0;i<(r?8:1);i++){
    const theta=i*Math.PI*.25,dx=r*Math.cos(theta),dy=r*Math.sin(theta);
    start.set(x+dx,y+dy,z+.075);
    ray.set(start,forward);ray.far=.24;
    targets.length=0;
    ray.intersectObject(shape,false,targets);
    if(targets[0]){
      const d=targets[0].point.z-z;
      nearest.push(Math.abs(d)+r*.42);
      if(r===0)clear.push(d);
    }
  }
  return [Math.min(...nearest),clear[0]];
}

for(const [id,model] of Object.entries(DRIVERS))for(const alt of [false,true]){
  const rig=buildDriver(id,alt),f=createFighter(FIGHTERS[id],0,0,0,0);
  f.variant=alt?id:null;f.form='robot';f.body.grounded=true;
  const tool=rig.limbs[0].items;
  for(let i=0;i<tool.length;i++){
    const mesh=tool[i].children[0],socket=mesh.userData.driverSocket;
    assert(socket?.bores.length,id+' '+i+' missing muzzle socket');
    const hits=socket.bores.map(p=>socketContacts(mesh.geometry,p,socket.axis));
    const kit=loadout(id,i,alt);
    f.driver=kit;
    const shot={slot:i,at:1,side:-1,cycle:0,dx:0,dy:0,dz:1,x0:-.32,y0:1.35,z0:.76,range:8};
    const target=new Vector3(shot.x0,shot.y0,shot.z0+shot.range);
    const settle=()=>{
      f.arms.firedAt=-1;rig.ready=false;
      for(let j=0;j<18;j++)poseDriver(rig,f,world,.7+j/60,1/60);
      f.arms.firedAt=1;
    };
    const compare=()=>{
      const bore=activeBore(rig,shot);
      bore.mesh.localToWorld(at.set(...bore.at));
      bore.mesh.localToWorld(point.set(...bore.at).add(scope.set(...bore.axis)));
      return {angle:degrees(point.sub(at).normalize(),drift.copy(target).sub(at).normalize()),point:at.toArray()};
    };
    settle();poseDriver(rig,f,world,1,1/60);
    const old=compare();
    settle();poseDriver(rig,f,world,1,1/60,shot);presentDriverGun(rig,shot,1);
    const current=compare();
    const shift=at.distanceTo(drift.set(...old.point));
    assert(current.angle<1&&current.angle<=old.angle+.0001,id+' '+i+' aim got worse');
    results.push({id,alt,i,name:i<3?model.items[i]:kit.gunName,bores:socket.bores,hits,old,current,shift});
  }
  rig.root.traverse(o=>o.geometry?.dispose());rig.skeleton?.dispose();
}
assert.equal(results.length,468);
const summary=label=>{
  const sorted=results.map(r=>r[label].angle).sort((a,b)=>a-b);
  return [sorted[0],sorted[sorted.length>>1],sorted.at(-1)];
};
console.log('PASS',results.length,'muzzle sockets','stock',summary('old'),'corrected',summary('current'));
const loose=results.filter(row=>row.hits.some(([gap])=>gap>.032)).map(r=>[r.id,r.alt,r.i,r.bores,r.hits]);
const strikes=results.filter(row=>row.hits.some(([,front])=>front>.026)).map(r=>[r.id,r.alt,r.i,r.bores,r.hits]);
assert.deepEqual(loose,[],'Sockets must stay attached to physical gun geometry');
assert.deepEqual(strikes,[],'Visible emitter paths must clear the gun');
