import assert from 'node:assert/strict';
import {Matrix4,Quaternion,Scene,Vector3} from 'three';
import {createEvents} from '../src/core/events.js';
import {buildDriver} from '../src/drivers/rig.js';
import {poseDriver,presentDriverGun} from '../src/drivers/motion.js';
import {activeBore,resetGunAim} from '../src/drivers/muzzle-pose.js';
import {createFighter} from '../src/core/fighter.js';
import {FIGHTERS} from '../src/config/fighters.js';
import {loadout} from '../src/drivers/kit.js';
import {driverShots} from '../src/render/arms/driver-shots.js';
import {createCommand} from '../src/core/input/actions.js';
import {tickGuns} from '../src/weapons/guns.js';
import {faceOff} from './duel.mjs';
import {createDriverMuzzleBursts} from '../src/effects/driver-muzzle-bursts.js';

const world={time:1,events:createEvents()},unused={time:1,events:createEvents()};
const view=driverShots(world),other=driverShots(unused),dt=1/60;
const f=createFighter(FIGHTERS.skyreaver,0,0,0,0);
f.variant='skyreaver';f.form='robot';f.body.grounded=true;
f.driver=loadout('skyreaver',2,true);
const rig=buildDriver('skyreaver',true),state={x:0,y:0,z:0,yaw:0,moved:0};
const fresh=()=>({
  a:new Vector3(-.32,1.35,.76),b:new Vector3(0,1.1,12),wide:.04,visualShot:null,
});
const fire=(first=true,past)=>{
  f.arms.firedAt=world.time;f.arms.side=-f.arms.side;
  const packet={
    by:f,x:0,y:1.1,z:12,x0:-.32,y0:1.35,z0:.76,first,gun:f.driver.type,
    driverGun:past??{slot:f.driver.index,variant:!!f.variant,at:world.time,placement:f.placement,
      side:f.arms.side,x0:-.32,y0:1.35,z0:.76,dx:0,dy:0,dz:1,range:24},
  };
  world.events.emit('bullet',packet);
  return packet;
};
const pose=()=>{
  const aim=view.aim(f);
  poseDriver(rig,f,state,world.time,dt,aim);
  presentDriverGun(rig,aim,world.time);
};
const socket=()=>{
  const b=activeBore(rig,view.aim(f));
  return b.mesh.localToWorld(new Vector3(...b.at));
};
const same=(a,b,msg)=>assert(a.distanceTo(b)<1e-7,msg);
const flash=()=>({origin:new Vector3(-.32,1.35,.76),aim:new Vector3(0,0,1),life:.09});
const apertures=[];
for(let i=0;i<3;i++){
  world.time=1+i*.17;
  const packet=fire(),pellet=fire(false,packet.driverGun),a=fresh(),b=fresh();
  const burst=flash();
  view.tracer(packet,a);view.tracer(pellet,b);view.flash(packet,burst);
  assert.equal(other.aim(f),null);
  pose();
  const expected=socket(),index=view.aim(f).cycle;
  apertures.push(index);
  view.capture(f,rig);
  view.finish(dt);
  same(a.a,expected,'Volley origin');
  same(b.a,expected,'Each pellet in a volley shares its initial bore');
  same(burst.origin,expected,'Flash follows the same bore');
  assert(burst.aim.lengthSq()>.999&&burst.aim.lengthSq()<1.001);
  same(view.light(f),expected,'Light follows the salvo origin');
  assert.equal(a.visualShot,null);
  assert.equal(b.visualShot,null);
}
assert.deepEqual(apertures,[0,1,2]);
resetGunAim(rig);
poseDriver(rig,f,state,world.time,0);
const idle=(rig.bones?.wrist0??rig.limbs[0].items[2]).quaternion.clone();
assert(idle.angleTo(new Quaternion())<Math.PI);
assert(!rig.gunSwing?.count);

world.time=2;const outgoing=fire(),next=fresh();view.tracer(outgoing,next);
f.driver=loadout('skyreaver',3,true);
assert.equal(view.aim(f),null);
assert.equal(view.light(f),false);
pose();view.capture(f,rig);view.finish(dt);
assert.deepEqual(next.a.toArray(),[-.32,1.35,.76],'After a swap use the original ray, not the incoming gun');
assert.equal(next.visualShot,null);

world.time=2.4;const hidden=fire(),side=fresh();view.tracer(hidden,side);
rig.root.visible=false;pose();view.capture(f,rig);view.finish(dt);
assert.deepEqual(side.a.toArray(),[-.32,1.35,.76],'Hidden tools cannot supply a visible pose');
rig.root.visible=true;
view.capture(f,rig);view.finish(dt);
assert.deepEqual(side.a.toArray(),[-.32,1.35,.76],'No stale shot after revealing gear');

world.time=2.8;const placed=fire(),discard=fresh();view.tracer(placed,discard);
const discardedFlash=flash();view.flash(placed,discardedFlash);
world.events.emit('place',null);
assert.equal(view.aim(f),null);
assert.equal(view.light(f),false);
assert.equal(discard.wide,0);
assert.equal(discardedFlash.life,0);
assert.equal(discard.visualShot,null);

world.time=3;const first=fire(),later=fire(),recycled=fresh();
view.tracer(first,recycled);view.tracer(later,recycled);pose();
const latest=socket();view.capture(f,rig);view.finish(dt);
same(recycled.a,latest,'The latest use of a tracer slot wins');

world.time=3.3;const behind={...fire(),x:0,y:1.2,z:-1},noRay=fresh();
world.events.emit('bullet',behind);view.tracer(behind,noRay);
pose();view.capture(f,rig);view.finish(dt);
assert.equal(noRay.wide,0,'No reverse tracer for a point-blank stop behind the bore');

world.time=4;const nonDriver={...fire(),driverGun:null},opaque=fresh();
world.events.emit('bullet',nonDriver);view.tracer(nonDriver,opaque);pose();view.capture(f,rig);view.finish(dt);
assert.deepEqual(opaque.a.toArray(),[-.32,1.35,.76],'Unmarked turret and other packets retain the original origin');
console.log('PASS tri-bore, pellets, light, swap, hide/reveal, reset, world isolation, reuse, short path and fallback');

// Captured from the stock simulation with seven seeded loadouts hitting one real target.
const expectedRounds=[
  ['bramble',true,1,32,205.0786762126,-.3261933822,2.4557800689,.8464418563526124],
  ['punchline',false,1,19,235.9440454817,.0987973480,2.9792685705,.288639385253191],
  ['skyreaver',true,2,10,229.2221824532,.0307988312,3.0241046827,.6603699019178748],
  ['blacktop',true,0,26,232.2737324435,-.1845298055,2.9053176486,.3978974090423435],
  ['hellblock',false,3,17,230.9230769231,.0307988312,3.0297259992,.023843338480219245],
  ['hellblock',false,5,24,208.2338543479,-.3261933822,3.0651485113,.5531654658261687],
  ['hellblock',false,-1,14,230,.0421506262,3.0636616139,.05181013769470155],
];

for(const [id,alt,slot,count,armor,firstX,lastZ,nextRandom] of expectedRounds){
  const {world:w,a:shooter,b:target}=faceOff(17,[id,'sawtooth'],8);
  shooter.form=slot<0?'car':'robot';
  if(slot>=0)shooter.driver=loadout(id,slot,alt);
  shooter.variant=alt?id:null;
  shooter.body.grounded=true;
  Object.assign(shooter.body,{x:0,y:0,z:-5});
  Object.assign(target.body,{x:.1,y:0,z:3});
  if(!w.targets.includes(target))w.targets.push(target);
  const command=createCommand(),rounds=[];
  command.aimPitch=.08;
  let ignitions=0;
  w.events.on('ablaze',()=>ignitions++);
  w.events.on('bullet',s=>{
    assert.equal(s.target,target);
    assert.equal(!!s.driverGun,slot>=0);
    if(s.driverGun)assert(Object.values(s.driverGun).every(v=>typeof v==='boolean'||Number.isFinite(v)));
    rounds.push(s);
  });
  for(let tick=0;tick<180;tick++){
    w.time=tick/60;
    tickGuns(shooter,command,tick<52||tick>105,1/60,w);
  }
  assert.equal(rounds.length,count,id+' rounds');
  assert(Math.abs(target.armor-armor)<1e-9,id+' damage');
  assert(Math.abs(rounds[0].x-firstX)<1e-9,id+' first target point');
  assert(Math.abs(rounds.at(-1).z-lastZ)<1e-9,id+' final target point');
  assert.equal(ignitions,id==='blacktop'?1:0,id+' burning');
  assert.equal(w.rng.next(),nextRandom,id+' entropy');
}
console.log('PASS 142 seeded target rounds across driver and vehicle guns');

// The driver jet may taper and drift, while its contact bound follows the original hit.
const fixture=new Scene(),bursts=createDriverMuzzleBursts(fixture,world.events);
const batch=fixture.getObjectByName('Driver muzzle bursts'),instanced=new Matrix4();
f.driver=loadout('skyreaver',1,true);
world.time=5;
const ignite=(distance)=>{
  const source=fire();
  const aim=view.aim(f);
  pose();
  const expected=socket();
  const fireAt={...source,x:expected.x,y:expected.y,z:expected.z+distance};
  world.events.emit('bullet',fireAt);
  const bit=bursts.add(fireAt,true);
  view.flash(fireAt,bit);
  const distal={life:.24,size:.58,vx:0,vy:0,vz:0,gravity:0};
  view.particle(fireAt,distal,2,.5);
  const distant={...distal};
  view.particle(fireAt,distant,4,.85);
  assert.equal(aim.slot,1);
  view.capture(f,rig);view.finish(dt);
  return {bit,distal,distant};
};
const short=ignite(.18);
assert(short.bit.reach>0&&short.bit.reach<=.18);
assert.equal(short.distal.life,0);
assert.equal(short.distant.life,0);
assert.equal(short.bit.carrier.life,0);
bursts.update(dt,true);
batch.getMatrixAt(0,instanced);
assert(new Vector3().setFromMatrixColumn(instanced,2).length()<=.18);
world.events.emit('place',null);
const behindBore=ignite(-.05);
assert.equal(behindBore.bit.life,0);
assert.equal(behindBore.distal.life,0);
world.events.emit('place',null);

const moving=ignite(9);
assert(moving.distant.z>moving.bit.origin.z+6);
assert(moving.distant.z+moving.distant.vz*moving.distant.life+moving.distant.size< moving.bit.origin.z+9);
assert(moving.bit.carrier.reach>8&&moving.bit.carrier.reach<9);
bursts.update(dt,true);
batch.getMatrixAt(0,instanced);
const muzzleStart=new Vector3().setFromMatrixPosition(instanced);
same(muzzleStart,moving.bit.origin,'Fuel starts at the nozzle');
for(let frame=0;frame<5;frame++)bursts.update(dt,true);
batch.getMatrixAt(0,instanced);
assert(new Vector3().setFromMatrixPosition(instanced).sub(muzzleStart).dot(moving.bit.aim)>.20);
for(let i=0;i<8;i++){
  world.time+=dt;
  ignite(9);
  bursts.update(dt,true);
  const amounts=batch.geometry.attributes.burn;
  let visible=0;
  for(let j=0;j<batch.count;j++)if(amounts.getZ(j)===1&&amounts.getX(j)>.34)visible++;
  assert.equal(visible,1,'Rapid firing keeps only one hot core');
}
world.events.emit('place',null);
assert.equal(batch.count,0);
console.log('PASS driver fuel contact cap, forward drift, repeated triggers and clear');
