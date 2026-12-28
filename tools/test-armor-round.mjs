import {scriptedContact} from '../src/combat/armor-contact.js';
import {clutch} from '../src/combat/clutch.js';
import {seize} from '../src/ultimates/catch.js';
import {strikeAround} from '../src/signature/common.js';
import {hitAround} from '../src/supers/common.js';
import {launch,tickShots} from '../src/weapons/shots.js';
import {deliver,strikeSphere} from '../src/combat/hits.js';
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
    assert.equal(deliver(world,a,b,spec,0,1),'missed');
    const trace=world.armorRays.get(b);
    // A zero-width axis misses in both cases. Only the wider striking
    // volume clips the surviving edge, including when it crosses a seam.
    assert.equal(trace.capsule(.65,2,4,.65,2,8,.12),null);
    assert(trace.capsule(.65,2,4,.65,2,8,.26));
    assert(trace.capsule(1.6,2,4,1.6,2,8,.01));
    assert.equal(trace.capsule(0,2,6,0,2,6,.2),null);
    assert(trace.capsule(1.6,2,5.71,1.6,2,5.71,.05));
    for(const volume of ['punch','hammer','grip','finisher','clash','plunge','jab','chain']){
      assert.equal(scriptedContact(world,a,b,{volume}),null,volume);
    }
    console.log('PASS finite swept contacts distinguish rim grazes and clear openings');
    assert.equal(trace.box(0,2,b.body.z,.25,.25,.45,.5),null);
    assert(trace.box(.74,2,b.body.z,.25,.25,.45,.5));
    assert.equal(seize(a,b,1,world),false);
    assert.equal(clutch(a,b,1,world),false);
    assert.equal(hitAround(world,a,spec,0,2,b.body.z,.25,hits),0);
    assert.equal(strikeAround(a,spec,[0,2,b.body.z],.25,world,'test'),0);
    assert.equal(a.sign.hits.length,0);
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
  let direct;
  world.events.on("hit",hit=>{if(hit.target===b)direct=hit;});
  const rocket=launch(world,a,'homing',{x:0,y:2,z:-5},{x:0,y:0,z:1});
  rocket.vz=1100;
  tickShots(1/60,world);
  assert(rocket.life<=0 && (open?rocket.z>7&&rocket.z<11:Math.abs(rocket.z-5.7)<.01),rocket.z);
  if(!open)assert.equal(direct?.z,rocket.z);
  console.log('PASS 1100 m/s impact at',rocket.z);
}

// Stress the full attack callbacks with a hole wider than each hit volume.
// The next tick puts a surviving edge in reach of the same attack.
import {startBuzzsaw,runBuzzsaw} from '../src/ultimates/buzzsaw.js';
import {startCrusher,runCrusher} from '../src/ultimates/crusher.js';
import {startWrecking,runWrecking} from '../src/ultimates/wrecking.js';
for(const [start,run,gap,yaw] of [[startBuzzsaw,runBuzzsaw,2,0],
  [startCrusher,runCrusher,3,0],[startWrecking,runWrecking,4,Math.PI]]){
  const {world,a,b,cmds}=createRing({gap});
  a.yaw=yaw;
  const g=new BoxGeometry(24,24,.6),n=g.attributes.position.count;
  g.setAttribute('skinIndex',new BufferAttribute(new Uint16Array(n*4),4));
  g.setAttribute('skinWeight',new BufferAttribute(Float32Array.from({length:n*4},(_,i)=>+(i%4===0)),4));
  const m=new SkinnedMesh(g),bone=new Bone();
  m.add(bone);m.bind(new Skeleton([bone]));
  bone.position.set(b.body.x,2,b.body.z);m.updateMatrixWorld(true);
  clipFractures(m,[{x:0,z:b.body.z,hx:7,hz:1,y0:-7,y1:11}]);
  const ray=armorRay(m,b);
  world.armorRays=new WeakMap([[b,ray]]);
  const health=b.armor;
  start(a,world);
  run(a,cmds[0],1/60,world);
  assert.equal(a.super.hits.length,0,run.name);
  assert.equal(b.armor,health);
  bone.position.x+=6.5;m.updateMatrixWorld(true);ray.refresh();
  run(a,cmds[0],1/60,world);
  assert(b.armor<health,run.name);
  console.log('PASS',run.name,'clears hole then connects with rim');
}

{
  const {world,a,b}=createRing({gap:12});
  b.prev.x=-8;b.body.x=8;
  const rocket=launch(world,a,'homing',{x:0,y:2,z:0},{x:0,y:0,z:1});
  rocket.age=.2;rocket.vz=720;
  tickShots(1/60,world);
  assert(rocket.life<=0&&rocket.z>0&&rocket.z<6);
  console.log('PASS crossing fighter and missile between frames');
}
