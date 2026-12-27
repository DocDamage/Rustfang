import assert from 'node:assert/strict';
import {World,Body,Box,Vec3} from '../src/vendor/cannon-es/cannon-es.js';
import {installSurfaceContacts,surfaceShape} from '../src/physics/fragment-surface.js';
import {BoxGeometry,TorusGeometry} from 'three';

const coords=g=>g.toNonIndexed().attributes.position.array;
const ring=surfaceShape(coords(new TorusGeometry(2,.5,12,36)));
for(const triangles of [false,true])for(const x of [0,2]){
  const s=new World({gravity:new Vec3(0,0,-9.81)});
  installSurfaceContacts(s);
  const arch=new Body({shape:ring,mass:0});
  s.addBody(arch);
  const shape=triangles?surfaceShape(coords(new BoxGeometry(.4,.4,.4))):new Box(new Vec3(.2,.2,.2));
  const falling=new Body({shape,mass:4,position:new Vec3(x,0,2)});
  s.addBody(falling);
  let count=0;
  falling.addEventListener('collide',()=>count++);
  for(let i=0;i<100;i++)s.step(1/120);
  console.log(triangles?'mesh':'box',x,count,falling.position.z);
  if(!x)assert(!count&&falling.position.z<0);
  else assert(count&&falling.position.z>.25);
}

// A physical fragment can push a target repeatedly without dealing damage
// again each time the movement solver and the rubble come back into contact.
import {contactBridge} from '../src/physics/debris-contacts.js';
{
  const s=new World(),b={x:0,y:0,z:0,vx:0,vy:0,vz:0,radius:1,height:2,axle:0,grounded:true};
  let total=0;
  const actor={body:b,alive:true,form:'robot',suffer:n=>{total+=n;}};
  const game={time:0,fighters:[actor],events:{emit(){}}};
  const bridge=contactBridge(game,s);
  const chunk=new Body({mass:1600,shape:new Box(new Vec3(.5,.5,.5)),collisionFilterGroup:4});
  s.addBody(chunk);
  const tick=(x,vx)=>{
    game.time+=1;b.vx=b.vy=b.vz=0;
    chunk.position.set(x,1,0);chunk.velocity.set(vx,0,0);
    chunk.angularVelocity.set(0,0,0);chunk.quaternion.set(0,0,0,1);
    chunk.aabbNeedsUpdate=true;
    bridge.begin([{body:chunk}]);s.step(1/60);bridge.finish(1/60);
  };
  tick(1.4,0);assert.equal(total,0);
  tick(5,0);tick(1.4,-11);
  const first=total;
  assert(first>0&&b.vx<0);
  tick(5,0);tick(1.4,-11);
  assert.equal(total,first);assert(b.vx<0);
  console.log('PASS settled overlap, single damage and repeated momentum transfer');
}
