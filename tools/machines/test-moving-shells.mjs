// Exercise the released meshes through the actual garage and native placement code.
import assert from 'node:assert/strict';
import { Matrix4 } from 'three';
import { ALL_IDS as EVERYONE, GUESTS } from '../../src/config/fighters.js';
import { loadLook } from '../../src/vehicles/roster.js';
import { variantLook } from '../../src/vehicles/boss-variants.js';
import { withBlenderArmor } from '../../src/vehicles/blender-meshes.js';
import { fitKit } from '../../src/garage/fit.js';
import { MOUNTS } from '../../src/garage/mounts.js';
import { createLoss } from '../../src/build/dress.js';
import { createPlacer } from '../../src/render/rig/placer.js';
import { createSkeleton, solveSkeleton } from '../../src/render/rig/skeleton.js';
import { createCarMotion } from '../../src/vehicles/car-motion.js';
import { SOCKETS } from '../../src/config/signature.js';
// The midway clowns were only ever forged, so they have no meshes of this kind.
const ALL_IDS = EVERYONE.filter((id) => !GUESTS.includes(id));
let poses=0;
for(const id of ALL_IDS)for(const alt of [false,true]){
  const source=await loadLook(id);
  const {model,style}=withBlenderArmor(id,alt?variantLook(id,source):source,alt);
  const {parts}=model,kit=fitKit(id,parts,{}),rig=style.rig;
  const mesh={bones:[...parts,...kit.pieces].map(()=>({matrixWorld:new Matrix4()})),marks:{tint(){}}};
  const placer=createPlacer(parts,mesh,rig,MOUNTS[id].lostWheels);
  placer.wear(kit);
  const skeleton=createSkeleton(),drawn=style.base.GUARD;
  solveSkeleton(skeleton,drawn,rig,...rig.stance.map(f=>({...f,y:0,pitch:0})));
  const car=createCarMotion(),I=new Matrix4(),loss=createLoss();
  const work=Object.fromEntries(SOCKETS.map(s=>[s,0]));
  const panelIndices=parts.map((p,i)=>p.name.startsWith('folio')?i:-1).filter(i=>i>=0);
  assert.equal(panelIndices.length,7);
  for(const damaged of [false,true,false]){
    loss.arm=damaged;loss.wheel=damaged;loss.side=1;
    loss.sign=Object.fromEntries(SOCKETS.map(s=>[s,damaged]));
    for(let tick=0;tick<=48;tick++){
      const shown=1-Math.abs(tick-24)/24;
      car.steer=.4*Math.cos(tick*.23);car.rolled=tick*.13;
      placer.place(I,I,skeleton,{car,shown,gear:shown,loss,drawn,boosting:false,work});
      for(const i of panelIndices){
        const p=parts[i],m=mesh.bones[i].matrixWorld;
        assert.ok(m.elements.every(Number.isFinite),id+' '+p.name);
        const hidden=damaged&&p.bone==='foreArmL';
        assert.equal(Boolean(placer.gone[i]),hidden,id+' '+p.name);
        assert.ok(hidden?Math.abs(m.determinant())<1e-9:Math.abs(m.determinant()-1)<1e-5);
      }
      poses++;
    }
  }
}
console.log('PASS',poses,'moving poses with seven panel transforms each, including arm loss and recovery');
