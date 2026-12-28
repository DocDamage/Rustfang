import assert from 'node:assert/strict';
import {BoxGeometry,BufferAttribute,SkinnedMesh,Bone,Skeleton} from 'three';
import {clipFractures} from '../src/render/world/fracture-clip.js';
import {sampleHands} from '../src/render/strike-pose.js';
import {scriptedContact} from '../src/combat/armor-contact.js';
import {armorRay} from '../src/render/armor-ray.js';

const a={form:'robot',alive:true,body:{x:0,y:0,z:-2},placement:1,flip:{p:1}};
const b={body:{x:0,y:0,z:0,height:4,radius:.3}};
const world={time:0,armorRays:new WeakMap()};
const g=new BoxGeometry(4,4,.4,10,10,2),n=g.attributes.position.count;
g.userData.rigidSkin=true;
g.setAttribute('skinIndex',new BufferAttribute(new Uint16Array(4*n),4));
g.setAttribute('skinWeight',new BufferAttribute(Float32Array.from({length:n*4},(_,i)=>+(i%4===0)),4));
const m=new SkinnedMesh(g),bone=new Bone();
m.add(bone);m.bind(new Skeleton([bone]));
bone.position.y=2;m.updateMatrixWorld(true);
clipFractures(m,[{x:0,z:0,hx:.8,hz:1,y0:1,y1:3}]);
const trace=armorRay(m,b);
world.armorRays.set(b,trace);
let x=0,z=-1;
const view={fighter:a,handAt:(name,v)=>v.set(name==='handL'?x:4,2,z)};
const hit=()=>scriptedContact(world,a,b,{hand:'handL',volume:'punch'});
sampleHands(world,view);z=1;world.time+=.016;sampleHands(world,view);
assert.equal(hit(),null);
x=1.35;world.time+=.016;sampleHands(world,view);
assert.equal(hit(),null);
z=-1;world.time+=.016;sampleHands(world,view);
assert(hit(),'animated fist crosses the rim while the centreline stays empty');
assert.equal(scriptedContact(world,a,b,{hand:'handR'}),null);
bone.position.x=5;m.updateMatrixWorld(true);trace.refresh();
assert.equal(hit(),null);
bone.position.x=0;m.updateMatrixWorld(true);trace.refresh();
a.placement++;sampleHands(world,view);assert.equal(hit(),null);
console.log('PASS moving fist, independent hands, opening, rim, pose invalidation and respawn');
a.driver={height:1.8};a.form='car';a.flip.p=0;
const wrist=new Bone(),right=new Bone();
right.position.x=6;
view.driverRig={bones:{wrist0:wrist,wrist1:right}};
wrist.position.set(0,2,-1);
sampleHands(world,view);
wrist.position.z=1;sampleHands(world,view);
assert.equal(hit(),null);
wrist.position.x=1.2;sampleHands(world,view);
wrist.position.z=-1;sampleHands(world,view);
assert(hit());
console.log('PASS driver wrist sweeps miss a hole and catch the surviving rim');

// Compare accelerated and full scans of the same cut geometry. Include
// nonuniform scale, rotated bones and mixed box/sphere/capsule queries.
m.geometry.userData.rigidSkin=false;
const reference=armorRay(m,b);
for(let i=0;i<48;i++){
  bone.rotation.set(i*.17,i*.09,i*.03);
  bone.scale.set(.75+i*.01,1.12,.67);
  m.updateMatrixWorld(true);
  trace.refresh();reference.refresh();
  const x=Math.sin(i)*2,z=Math.cos(i*.3);
  for(const query of [
    t=>t.sphere(x,1.75,z,.31),
    t=>t.capsule(x,1.9,-1.3,x+.21,2.1,1.3,.12),
    t=>t.box(x,2.4,z,.41,.17,.5,i*.17),
  ])assert.deepEqual(query(trace),query(reference));
}
console.log('PASS 144 rigid broad-phase checks against full triangle scans');

import {mountedContact} from '../src/combat/mounted-contact.js';
import {chainContact,towLinks} from '../src/combat/chain-path.js';
const actor={body:{x:0,y:0,z:-2},placement:5,form:'robot',alive:true,flip:{p:1},yaw:0};
const mock={fighter:actor,handAt:(name,v)=>v.set(name.startsWith('foot')?1.2:0,2,z)};
bone.rotation.set(0,0,0);bone.scale.setScalar(1);m.updateMatrixWorld(true);trace.refresh();
z=-1;sampleHands(world,mock);z=1;sampleHands(world,mock);
assert.equal(scriptedContact(world,actor,b,{reach:2,radius:2}),null);
assert(scriptedContact(world,actor,b,{id:'spinKick',reach:2,radius:2}));
actor.prev={x:0,y:0,z:-4,yaw:0};
assert(mountedContact(world,actor,b,1.1,2,1,.1));
assert.equal(mountedContact(world,actor,b,0,2,1,.1),null);
assert.equal(chainContact(world,actor,b),null);
actor.body.x=20;
assert(chainContact(world,actor,b));
const links=[];
towLinks({...actor.body,yaw:actor.yaw},b.body,(...ends)=>{links.push(ends);});
for(let i=1;i<links.length;i++)assert.deepEqual(links[i-1].slice(3),links[i].slice(0,3));
assert.deepEqual(links.at(-1).slice(3),[0,1.6,0]);
console.log('PASS fist versus foot, mounted sweep, visible chain link contacts');
// An unavailable pose must preserve the authored facing, even off target.
const offAxis={body:{x:0,y:0,z:0}}, other={body:{x:3,z:0}};
const stale={armorRays:new Map([[other,{sphere:(...args)=>args}]])};
assert.deepEqual(scriptedContact(stale,offAxis,other,{reach:2,height:1,radius:.2},0,1),[0,1,2,.2]);
