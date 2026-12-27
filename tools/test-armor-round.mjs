import {strikeSphere} from '../src/combat/hits.js';
import {shapeBody,BOT} from '../src/core/fighter.js';
import assert from 'node:assert/strict';
import {createRing} from './ring.mjs';
import {addFighter,placeFighter} from '../src/core/sim.js';
import {tickGuns} from '../src/weapons/guns.js';
import {armorRay} from '../src/render/armor-ray.js';
import {clipFractures} from '../src/render/world/fracture-clip.js';
import {BoxGeometry,BufferAttribute,SkinnedMesh,Bone,Skeleton} from 'three';

for(const open of [false,true]){
  const {world,a,b,cmds}=createRing({gap:12});
  const rear=addFighter(world,'greasetrap');
  placeFighter(world,rear,0,0,11,Math.PI);
  rear.form=BOT;shapeBody(rear);
  if(!world.targets.includes(rear))world.targets.push(rear);
  const g=new BoxGeometry(4,4,.6),n=g.attributes.position.count;
  g.setAttribute('skinIndex',new BufferAttribute(new Uint16Array(n*4),4));
  g.setAttribute('skinWeight',new BufferAttribute(Float32Array.from({length:n*4},(_,i)=>+(i%4===0)),4));
  const m=new SkinnedMesh(g),bone=new Bone();
  m.add(bone);m.bind(new Skeleton([bone]));
  bone.position.set(b.body.x,b.body.y+2,b.body.z);
  m.updateMatrixWorld(true);
  if(open)clipFractures(m,[{x:0,z:b.body.z,hx:.85,hz:1,y0:1,y1:3}]);
  world.armorRays=new WeakMap([[b,armorRay(m,b)]]);
  const hits=[],spec={damage:1,knock:[0,0],stop:0,light:true};
  if(open){
    assert.equal(strikeSphere(world,a,hits,spec,0,2,b.body.z,.25),0);
    assert.equal(hits.length,0);
    assert.equal(strikeSphere(world,a,hits,spec,.73,2,b.body.z,.25),1);
    assert.equal(hits[0],b);
    console.log('PASS narrow melee misses through opening and lands on rim');
  }
  let shot;
  world.events.on('bullet',s=>{shot??=s;});
  tickGuns(a,cmds[0],true,1/60,world);
  assert(shot&&shot.target===(open?rear:b),'wrong target at z '+shot?.z);
  console.log('PASS live gun vs',open?'through-hole and second fighter':'solid armor');
}
