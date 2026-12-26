// The final downtown tile row is only 600 m deep. Start row 7 on the actual common boundary.
import { decodeTerrain,loadElmFile,terrainHeight } from './load.js';
import { addBlock } from '../../physics/colliders.js';
import { addFootprint } from '../world/plan.js';

export async function loadSouth(campus=false){
  const manifest=await loadElmFile((campus?'unh':'south')+'/manifest.json');
  const files=[manifest.ct,manifest.ground,manifest.network];
  const [ct,ground,network]=await Promise.all(files.map(m=>loadElmFile(m.file)));
  const grid=decodeTerrain(ground.terrain),cover=Uint8Array.from(atob(ground.cover),x=>x.charCodeAt(0));
  const [left,bottom,right,top]=manifest.boundsEN,width=right-left;
  if(cover.length!==width*(top-bottom)||ct.buildings.length!==manifest.buildings||
    manifest.photos.length!==(campus?8:12))
    throw Error('Incomplete West Haven terrain');
  const tiles=manifest.photos.map(meta=>{
    const bytes=new Uint8Array(800*meta.height);
    const z=meta.z*800-2700-(meta.z>=7?200:0),u=meta.x*800-3400;
    for(let j=0;j<meta.height;j++){
      const i=(z-205200+top+j)*width+u+291000-left;
      bytes.set(cover.subarray(i,i+800),j*800);
    }
    return {meta,bytes};
  });
  return {manifest,...ct,...(campus?{ways:network}:network),tiles,base:(x,z)=>terrainHeight(grid,x,z)};
}

export function addSouth(plan,south){
  for(const b of south.buildings)addFootprint(plan,b);
  if(plan.geo.campus){
    for(const b of plan.geo.campus.buildings)addFootprint(plan,b);
    for(const [x,z,hx,hz] of [[-5000,500,800,.04],[-5000,3500,800,.04],
      [-4200,-1100,.04,1600],[-4200,4300,.04,800]])addBlock(plan.colliders,{x,z,hx,hz,y0:-100,y1:250});
  }
  // The harbour to the east is outside the survey. Keep the original east shore boundary there.
  addBlock(plan.colliders,{x:1200,z:2700,hx:2200,hz:.04,y0:-100,y1:250});
  addBlock(plan.colliders,{x:-1000,z:3900,hx:.04,hz:1200,y0:-100,y1:250});
}
