// Exercise the production solver with the car and robot footprints at both public entrances.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DRIVE } from '../src/config/drive.js';
import { ROBOT } from '../src/config/robot.js';
import { createBody,moveBody } from '../src/physics/body.js';
import { createColliders } from '../src/physics/colliders.js';
import { decodeTerrain, terrainHeight } from '../src/stages/elm-city/load.js';
import { addPublicHall, BEINECKE_ID } from '../src/stages/elm-city/public-hall.js';
import { addUnitedChurch, UNITED_ID } from '../src/stages/elm-city/united-church.js';
const load=(tileId,id,build)=>{
  const path=new URL('../assets/stages/elm-city/tile-'+tileId+'.json.gz',import.meta.url);
  const tile=JSON.parse(gunzipSync(readFileSync(path)));
  const grid=decodeTerrain(tile.terrain),heightAt=(x,z)=>terrainHeight(grid,x,z);
  const colliders=createColliders(3400,{heightAt}),plan={structures:[],colliders};
  build(plan,tile.buildings.find(row=>row[0]===id));
  return {colliders,structure:plan.structures[0],heightAt};
};
const church=load('3-3',UNITED_ID,addUnitedChurch),hall=load('2-2',BEINECKE_ID,addPublicHall);
const {frame,floor}=church.structure.church,h=hall.structure.hall;
const c=Math.cos(frame.angle),s=Math.sin(frame.angle);
const united=(u,v)=>[(u+frame.u0)*c-(v+frame.v0)*s,(u+frame.u0)*s+(v+frame.v0)*c];
const a=Math.cos(h.frame.yaw),b=Math.sin(h.frame.yaw);
const beinecke=(u,v)=>[h.frame.x+u*a+v*b,h.frame.z-u*b+v*a];
function drive(map,spec,start,points,id){
  const [x,z]=start;
  const body=createBody(x,map.heightAt(x,z),z);
  const equip=mode=>Object.assign(body,{radius:mode.radius,height:mode.height,step:mode.step,
    axle:mode.axle??0,snap:mode.snap});
  equip(spec);
  for(const target of points){
    if(target===ROBOT){equip(ROBOT);continue;}
    const [X,Z]=target;
    for(let i=0;i<240;i++){
      const dx=X-body.x,dz=Z-body.z,len=Math.hypot(dx,dz);
      if(len<.08)break;
      body.yaw=Math.atan2(dx,dz);
      body.vx=7*dx/len;body.vz=7*dz/len;body.vy-=.5;
      moveBody(map.colliders,body,1/60);
    }
    assert.ok(Math.hypot(body.x-X,body.z-Z)<.12,`${id} blocked on approach to ${X},${Z}`);
  }
  console.log('Reached',id,'at',body.y);
  return body;
}
for(const sign of [-1,1]){
  const u=drive(church,DRIVE,united(42,11.4),[united(28.7,11.4),ROBOT,
    united(28.7,11.4+sign*8.8),united(25.45,11.4+sign*8.8)],'United');
  const v=drive(hall,DRIVE,beinecke(0,19),[beinecke(0,h.stairs.sv),ROBOT,
    beinecke(13*sign,h.stairs.sv)],'Beinecke');
  assert.ok(u.grounded&&Math.abs(u.y-floor-4.12)<1e-4,'United gallery reached');
  assert.ok(v.grounded&&Math.abs(v.y-h.deck)<1e-4,'Beinecke balcony reached');
}
