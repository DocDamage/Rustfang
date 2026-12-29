import assert from 'node:assert/strict';
import {ALL_IDS,FIGHTERS} from '../src/config/fighters.js';
import {createFighter,shapeBody} from '../src/core/fighter.js';
import {buildDriver} from '../src/drivers/rig.js';
import {poseDriver} from '../src/drivers/motion.js';
import {loadout} from '../src/drivers/kit.js';
import {createDemo} from '../src/showroom/demo.js';
import {driverLibrary} from '../src/showroom/library.js';
import {sample} from '../src/drivers/choreography.js';

const fight=new Set(),jump=new Set(),titles=new Set(),demo=createDemo();
const travel=[
  f=>{f.body.vz=8;},f=>{f.body.grounded=false;f.body.vy=7;},
  f=>{f.body.grounded=false;f.body.vy=-9;},f=>{f.climb.active=true;f.climb.up=5;},
  f=>{f.climb.active=true;f.climb.run=.4;f.climb.side=-7;},
  f=>{f.slide.on=true;},f=>{f.body.afloat=true;},f=>{f.swing.kind='bar';},
  f=>{f.gear.on=true;},f=>{f.evade.time=.2;},f=>{f.jump.charging=true;f.jump.time=.3;},
  f=>{f.shield.until=4;},f=>{f.arms.firedAt=1;},
  ...['backflip','frontflip','sideflip','corkscrew','roll'].map(name=>f=>{
    f.body.grounded=false;Object.assign(f.trick,{name,at:1,time:.5,way:-1});
  }),
];
for(const id of ALL_IDS){
  const rig=buildDriver(id,false);
  const draw=(f,time)=>{
    poseDriver(rig,f,{x:0,y:0,z:0,yaw:0,moved:.11},time,1/60);
    rig.root.updateMatrixWorld(true);
    for(const node of [rig.hips,rig.face,rig.chest,...rig.limbs.flatMap(l=>[l.arm,l.leg,l.shin,l.hand])])
      assert.ok(node.matrixWorld.elements.every(Number.isFinite),id+' nonfinite pose');
  };
  for(const [i,setup] of travel.entries()){
    const f=createFighter(FIGHTERS[id],0,0,0,0);
    f.driver=loadout(id,i%6);f.body.grounded=true;setup(f);
    if(i===1)jump.add(JSON.stringify([0,1].map(j=>sample(rig.d,f,1,0,0).limb(j))));
    for(let frame=0;frame<30;frame++)draw(f,1+frame/60);
  }
  const probe=createFighter(FIGHTERS[id],0,0,0,0);
  probe.driver=loadout(id,0);
  const planes=['jab','uppercut','groundSlam','hook','cross'].map(name=>{
    probe.attack.move={id:name,input:name==='cross'?'LL':'L',startup:.15,active:.1,recovery:.25};
    probe.attack.time=.16;
    const pose=sample(rig.d,probe,1,0,0);
    return JSON.stringify([pose.yaw(0),pose.pitch(0),pose.limb(1)]);
  });
  assert.equal(new Set(planes).size,5,id+' attack arcs');
  for(let slot=0;slot<6;slot++){
    const [strike,gun]=driverLibrary(id,slot);
    titles.add(strike.name);
    for(const cue of [strike,gun]){
      demo.reset(id,'robot',cue);
      const {hero,world}=demo;
      hero.driver=loadout(id,slot);shapeBody(hero);
      let seen=false;
      for(let frame=0;frame<48;frame++){
        demo.tick();draw(hero,world.time);
        const pose=sample(rig.d,hero,world.time,0,0);
        if(cue===gun)seen ||= pose.shoot>0;
        else if(pose.impact>.99){
          if(!seen&&!slot)fight.add(JSON.stringify(pose.limb(1)));
          seen=true;
        }
      }
      assert.ok(seen,id+' '+cue.name+' '+slot);
    }
  }
  rig.root.traverse(m=>m.geometry?.dispose());
}
for(const set of [fight,jump,titles])assert.equal(set.size,ALL_IDS.length);
console.log(`PASS ${ALL_IDS.length} distinct strike and leap poses, 18 motion states, ` +
  `${12*ALL_IDS.length} simulated kit performances`);
