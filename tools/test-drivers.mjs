import assert from 'node:assert/strict';
import {ALL_IDS,FIGHTERS} from '../src/config/fighters.js';
import {createFighter} from '../src/core/fighter.js';
import {createWorld,addFighter,stepWorld} from '../src/core/sim.js';
import {startBout,endBout} from '../src/core/line-up.js';
import {arenaPlan} from '../src/core/places.js';
import {EMPTY_YARD} from '../src/arena/plaza.js';
import {ACT,createCommand} from '../src/core/input/actions.js';
import {rulesFor} from '../src/modes/catalog.js';
import {buildDriver} from '../src/drivers/rig.js';
import {poseDriver} from '../src/drivers/motion.js';
import {loadout} from '../src/drivers/kit.js';
import {DRIVERS} from '../src/drivers/roster.js';
assert.equal(new Set(Object.values(DRIVERS).flatMap(d=>d.items)).size,6*ALL_IDS.length);
const baseMeshes=new Map();
for(const id of ALL_IDS)for(const alt of [false,true]){
  const rig=buildDriver(id,alt),f=createFighter(FIGHTERS[id],0,0,0,0);
  const parts=[rig.face,...rig.limbs.flatMap(l=>l.items)];
  const meshes=parts.map((part,i)=>(i||!rig.stand?part.children[0]:rig.expression).geometry.attributes.position.array);
  for(const item of parts.slice(1)){
    const {position,normal,color,uv}=item.children[0].geometry.attributes;
    assert.ok(position.count>0&&position.count%3===0,id+' empty tool');
    for(const attr of [position,normal,color,uv]){
      assert.equal(attr.count,position.count);
      assert.ok(attr.array.every(Number.isFinite),id+' invalid tool attribute');
    }
  }
  if(id==='warbringer'||id==='railreaper')for(const [i,item] of rig.limbs[0].items.slice(0,3).entries()){
    const mesh=item.children[0],{bores}=mesh.userData.driverSocket;
    const {position}=mesh.geometry.attributes;
    assert.equal(bores.length,id==='railreaper'?i+1:i===2?4:1,id+' bore count');
    for(const [j,[x,y,z]] of bores.entries()){
      assert(j===0||x>=bores[j-1][0],id+' bore order');
      let lip=0;
      for(let k=0;k<position.count;k++){
        if(Math.abs(position.getZ(k)-z)>.00015)continue;
        const radius=Math.hypot(position.getX(k)-x,position.getY(k)-y);
        if(radius>.009&&radius<.028)lip++;
      }
      assert(lip>=18,id+' modeled opening '+j);
    }
  }
  if(alt)meshes.forEach((mesh,i)=>assert.notDeepEqual(mesh,baseMeshes.get(id)[i],id+' geometry '+i));
  else baseMeshes.set(id,meshes);
  for(let i=0;i<6;i++){
    f.driver=loadout(id,i);f.body.vx=i*3;f.body.grounded=i<3;
    f.slide.on=i===1;f.climb.active=i===3;f.gear.on=i===4;f.body.afloat=i===5;
    poseDriver(rig,f,{x:0,y:0,z:0,yaw:0,moved:.15},i,.016);
    rig.root.updateMatrixWorld(true);
    rig.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),id));
    for(const arm of rig.limbs)assert.deepEqual(arm.items.map(o=>o.visible),arm.items.map((_,j)=>j===i));
  }
  rig.root.traverse(o=>o.geometry?.dispose());
}
const p=arenaPlan(EMPTY_YARD),world=createWorld(4,p),hero=addFighter(world,'hellblock');
const a=createCommand(),b=createCommand(),tick=n=>{for(let i=0;i<n;i++)stepWorld(world,[a,b])};
startBout(world,p,['sawtooth'],1,undefined,rulesFor('alley-duel'));tick(180);
for(let i=1;i<=6;i++){
  a.pressed=ACT.transform;tick(1);a.pressed=0;tick(2);
  assert.equal(hero.driver.index,i%6);assert.equal(hero.form,'robot');
}
const foe=world.fighters[1];
const place=()=>{Object.assign(hero.body,{x:0,z:0,y:0});hero.yaw=a.aimYaw=0;Object.assign(foe.body,{x:0,y:0,z:1.55})};
place();const hp=foe.armor;
a.held=ACT.gun;tick(12);a.held=0;assert.ok(foe.armor<hp);
tick(45);place();const hp2=foe.armor;
a.pressed=ACT.light;tick(1);a.pressed=0;tick(28);assert.ok(foe.armor<hp2);
endBout(world,p);assert.equal(hero.driver,null);
startBout(world,p,['warbringer'],1,undefined,rulesFor('kaijus'));
assert.ok(world.fighters[1].body.height>9&&hero.body.height<2.5);
console.log(`PASS ${2*ALL_IDS.length} rigs, ${6*ALL_IDS.length} signature names, ` +
  'six loadouts, gun and melee hits, mode cleanup and boss sizing');
