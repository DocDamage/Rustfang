// The final downtown tile row is only 600 m deep. Start row 7 on the actual common boundary.
import { decodeBytes,decodeTerrain,loadElmFile,terrainHeight } from './load.js';
import { addBlock } from '../../physics/colliders.js';
import { addFootprint } from '../world/plan.js';

export async function loadSouth(campus=false,part=campus?'unh':'south'){
  const manifest=await loadElmFile(part+'/manifest.json');
  const files=[manifest.ct,manifest.ground,manifest.network];
  const [ct,ground,network]=await Promise.all(files.map(m=>m?loadElmFile(m.file):{}));
  const grid=decodeTerrain(ground.terrain),cover=decodeBytes(ground.cover);
  const [left,bottom,right,top]=manifest.boundsEN,width=right-left;
  if(cover.length!==width*(top-bottom)||ct.buildings.length!==manifest.buildings||
    manifest.photos.length!==({shore:30,heights:14,unh:8,south:12,north:4,point:3,whwest:6,whmid:10,whpost:9,
      whbeach:16,wheast:8,whseam:2})[part])
    throw Error('Incomplete terrain for '+part);
  const tiles=manifest.photos.map(meta=>{
    const bytes=new Uint8Array(meta.width*meta.height);
    const z=meta.z*800-2700-(meta.z>=7?200:0),u=meta.x*800-3400-(meta.x>=9?400:0);
    for(let j=0;j<meta.height;j++){
      const i=(z-205200+top+j)*width+u+291000-left;
      bytes.set(cover.subarray(i,i+meta.width),j*meta.width);
    }
    return {meta,bytes};
  });
  return {manifest,...ct,...(campus?{ways:network}:network),tiles,base:(x,z)=>terrainHeight(grid,x,z)};
}

export function addSouth(plan,south){
  for(const b of south.buildings)addFootprint(plan,b);
  if(plan.geo.campus){
    for(const b of plan.geo.campus.buildings)addFootprint(plan,b);
    if(!plan.geo.wh)for(const [x,z,hx,hz] of [[-5000,500,800,.04],[-5000,3500,800,.04],
      [-4200,-1100,.04,1600],[-4200,4300,.04,800]])addBlock(plan.colliders,{x,z,hx,hz,y0:-100,y1:250});
  }
  if(plan.geo.east){
    for(const b of plan.geo.east.buildings)addFootprint(plan,b);
    for(const b of plan.geo.heights.buildings)addFootprint(plan,b);
    // The new rectangles meet at the former southeast corner of the core grid.
    if(!plan.geo.wh)for(const [x,z,hx,hz] of [[4200,2700,800,.04],[3400,4700,.04,2000],
      [-1000,5900,.04,800],[-2600,5100,1600,.04]]){
      addBlock(plan.colliders,{x,z,hx,hz,y0:-100,y1:250});
    }
    return;
  }
  // Older southern snapshots stop at the west shore.
  addBlock(plan.colliders,{x:1200,z:2700,hx:2200,hz:.04,y0:-100,y1:250});
  addBlock(plan.colliders,{x:-1000,z:3900,hx:.04,hz:1200,y0:-100,y1:250});
}
