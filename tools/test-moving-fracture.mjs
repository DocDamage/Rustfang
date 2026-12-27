import assert from 'node:assert/strict';
import {InstancedMesh,Matrix4,Mesh,BoxGeometry,MeshBasicMaterial,Raycaster,Vector3,DoubleSide} from 'three';
import {arenaPlan} from '../src/core/places.js';
import {createWorld,addFighter} from '../src/core/sim.js';
import {shapeBody} from '../src/core/fighter.js';
import {createWorldPlan,addFootprint} from '../src/stages/world/plan.js';
import {unit} from '../src/stages/world/grift-kit.js';
import {readCurve,createReading} from '../src/physics/curves.js';
import {castSegment} from '../src/physics/queries.js';
import {moveCabin} from '../src/physics/colliders.js';
import {clipFractures} from '../src/render/world/fracture-clip.js';
import {syncCabin} from '../src/render/world/grift-show.js';
import {drawPiece} from '../src/render/arena/draw-piece.js';
const make=()=>({...createWorldPlan('test','test','test',{minX:-120,maxX:120,minZ:-120,maxZ:120},
  {heightAt:()=>0}),coast:[]});
{
  const p=make(),a=unit(p,0,0,'ride');a.box(0,0,6,3,0,5,0xccaa88);
  const root=a.a.collision[0],set=p.colliders;
  moveCabin(set,root,5,4,5,0);
  const w=createWorld(4,p);
  const mesh=new Mesh(new BoxGeometry(6,5,3),Array.from({length:6},()=>new MeshBasicMaterial()));
  w.ruin.hurt(6,4,5,1.9,7);syncCabin(mesh,root);
  const geom=mesh.geometry;syncCabin(mesh,root);assert.equal(mesh.geometry,geom);
  assert(geom.groups.length>0&&geom.groups.every(g=>g.start+g.count<=geom.index.count));
  const ray=new Raycaster(new Vector3(1,0,5),new Vector3(0,0,-1));
  assert(!ray.intersectObject(mesh).length);
  moveCabin(set,root,65,8,40,Math.PI/2);
  assert.equal(castSegment(set,60,8,39,70,8,39),1);
  assert(castSegment(set,60,8,42,70,8,42)<1);
  assert.equal(castSegment(set,3,4,0,3,4,10),1);
  assert([...root.fragments].every(s=>w.ruin.byShape.get(s)===a.a.ruin));
  console.log('PASS rotated cabin, open ray, surviving side, no ghost collision, material groups');
}
{
  const p=arenaPlan({name:'loop',spawn:[0,0,0],pieces:[{k:'loop',w:10,h:24,x:0,y:0,z:0,r:0}]});
  const w=createWorld(4,p),part=p.parts[0],c=part.curves[0];
  const mesh=new Mesh(drawPiece(part),new MeshBasicMaterial({side:DoubleSide}));
  const ray=new Raycaster(new Vector3(0,28,0),new Vector3(0,-1,0),0,9);
  assert(ray.intersectObject(mesh).length);
  assert(readCurve(c,0,24,0,createReading()).inside);
  w.ruin.hurt(0,24,0,2.8,12);
  assert(!readCurve(c,0,24,0,createReading()).inside);
  assert(readCurve(c,4,24,0,createReading()).inside);
  clipFractures(mesh,part.ruin.cuts);
  assert.equal(ray.intersectObject(mesh).length,0);
  console.log('PASS loop crown mesh and riding surface open together');
}
{
  const p=make();
  addFootprint(p,[1,0,10,1,[[[[0,0],[10,0],[10,3],[3,3],[3,10],[0,10],[0,0]]]]]);
  const w=createWorld(4,p);
  w.ruin.hurt(1.5,4,7,2.25,10);
  assert.equal(castSegment(p.colliders,-2,4,7,12,4,7),1);
  assert.equal(castSegment(p.colliders,5,2,6,9,2,6),1);
  assert(castSegment(p.colliders,-2,8,7,12,8,7)<1);
  console.log('PASS concave prism kept recessed courtyard and overhead material');
}
for(const form of ['car','robot','traffic']){
  const p=make(),w=createWorld(42,p),f=addFighter(w,'hellblock');
  f.form=form==='robot'?'robot':'car';shapeBody(f);
  Object.assign(f.body,{x:0,y:0,z:0,vx:0,vy:0,vz:0,grounded:true});
  const traffic={x:0,y:0,z:-1,yaw:0,speed:1,ruin:{kind:'vehicle',health:55,strength:55}};
  if(form==='traffic'){p.fleet={cars:[traffic]};f.body.x=40;}
  let impulse=0;
  w.events.on('debrisStrike',e=>impulse+=e.impulse);
  const before=f.armor;
  w.debris.burst({x:.6,y:f.body.height+6,z:0,hx:1.2,hy:1,hz:1,power:0});
  for(let j=0;j<120;j++){w.time+=1/60;w.tick++;w.debris.tick(1/60);}
  assert(impulse>0);
  if(form==='traffic')assert(traffic.speed!==1&&traffic.ruin.health<55);
  else assert(f.armor<before&&Math.abs(f.body.vx)>.01);
  console.log('PASS debris impact',form,Math.round(impulse),'N s');
}
{
  const p=arenaPlan({name:'ramp',spawn:[0,0,0],pieces:[{k:'wedge',w:12,l:20,h:8,x:0,y:0,z:0,r:0}]});
  const w=createWorld(1,p),set=p.colliders;
  const ray=(x,z)=>castSegment(set,x,10,z,x,-1,z);
  const before=[ray(4,0),ray(0,5),ray(0,-5)];
  w.ruin.hurt(0,4,0,2,7);
  assert.equal(ray(0,0),1);
  assert([ray(4,0),ray(0,5),ray(0,-5)].every((t,i)=>Math.abs(t-before[i])<1e-10));
  console.log('PASS retained ramp grades on both sides');
}
{
  const geo=new BoxGeometry(4,4,1),batch=new InstancedMesh(geo,new MeshBasicMaterial(),2);
  batch.position.set(12,3,0);
  batch.setMatrixAt(0,new Matrix4().makeTranslation(5,0,0));
  batch.setMatrixAt(1,new Matrix4().makeTranslation(-5,0,0));
  clipFractures(batch,[{x:17,z:0,y0:2,y1:4,hx:1,hz:1}]);
  batch.updateMatrixWorld(true);
  assert.equal(batch.children.length,1);
  assert.equal(batch.geometry,geo);
  const ray=x=>new Raycaster(new Vector3(x,3,3),new Vector3(0,0,-1)).intersectObject(batch);
  assert(!ray(17).length&&ray(18.5).length&&ray(7).length);
  console.log('PASS instanced opening and surviving copy');
}
{
  const w=createWorld(42,make()),f=addFighter(w,'hellblock');
  Object.assign(f.body,{x:0,y:0,z:0,vx:0,vy:0,vz:0,grounded:true});
  const before=f.armor;
  w.events.emit('hit',{attacker:f,target:f,x:0,y:.8,z:0,heavy:true,damage:24});
  assert(w.debris.pieces.length>0);
  assert(w.debris.pieces.every(p=>!(p.body.collisionFilterMask&2)));
  for(let j=0;j<45;j++){w.time+=1/60;w.tick++;w.debris.tick(1/60);}
  assert.equal(f.armor,before);
  f.body.x=20;
  w.debris.tick(1/60);
  assert(w.debris.pieces.every(p=>p.body.collisionFilterMask&2));
  console.log('PASS armor clears its source hull before actor collisions');
}
{
  const batch=new InstancedMesh(new BoxGeometry(3,3,.25),new MeshBasicMaterial({side:DoubleSide}),2);
  batch.position.x=50;
  batch.setMatrixAt(0,new Matrix4().makeTranslation(2,0,0));
  batch.setMatrixAt(1,new Matrix4().makeTranslation(8,0,0));
  clipFractures(batch,[{x:2,z:0,hx:.4,hz:.4,y0:-.4,y1:.4}],true);
  batch.position.x+=9;
  batch.updateMatrixWorld(true);
  const ray=x=>new Raycaster(new Vector3(x,0,2),new Vector3(0,0,-1)).intersectObject(batch,true);
  assert.equal(batch.children.length,1);
  assert(!ray(61).length&&ray(62).length&&ray(67).length);
  clipFractures(batch,[{x:3,z:0,hx:.25,hz:.25,y0:-.3,y1:.3}],true);
  batch.updateMatrixWorld(true);
  assert(!ray(61).length&&!ray(62).length&&ray(61.6).length&&ray(67).length);
  console.log('PASS local breach travels with instanced ride');
}
