import { addCoogan } from './coogan.js';
// Separate west strip keeps the original 63 geographic tiles and their checksums intact.
import { loadElmFile,decodeTerrain,terrainHeight } from './load.js';
import { addFootprint } from '../world/plan.js';
const bytes=s=>Uint8Array.from(atob(s),v=>v.charCodeAt(0));
export async function loadWest(){
  const manifest=await loadElmFile('west/manifest.json');
  const [ct,features]=await Promise.all([manifest.ct,manifest.osm].map(m=>loadElmFile(m.file)));
  const grid=decodeTerrain(ct.terrain),cover=bytes(ct.cover),deck=bytes(ct.deck);
  if(cover.length!==800*5400||deck.length!==200*1350*2||ct.buildings.length!==manifest.buildings)
    throw Error('Invalid west New Haven tile strip');
  const tiles=manifest.photos.map(meta=>({meta,bytes:cover.subarray(meta.z*640000,meta.z*640000+800*meta.height)}));
  function base(x,z){
    // Blend the last half-cell to the first sample of the old grid, shared by both terrain meshes.
    return terrainHeight(grid,x>-3402?2*(x+3402)-3402:x,z);
  }
  function ground(x,z){
    const gx=Math.max(0,Math.floor(x+4200)),gz=Math.max(0,Math.min(5399,Math.floor(z+2700)));
    const y=base(x,z);
    // Use bare earth around Edgewood. The twelve bridge profiles there replace tree-obscured returns.
    if((x>-3760&&z< -500&&z> -1930)||cover[gx+800*gz]!==10)return y;
    const index=2*(Math.floor(gx/4)+200*Math.floor(gz/4));
    const h=deck[index]+256*deck[index+1];
    return Math.max(y,(h>32767?h-65536:h)/100);
  }
  return {manifest,features,tiles,base,ground,buildings:ct.buildings,architecture:ct.architecture,canopy:ct.canopy};
}
export function addWest(plan,west){
  for(const b of west.buildings){
    if(b[0]===1187610)continue; // open octagonal shelter, posts replace the filled roof projection
    if(addCoogan(plan,b))continue;
    addFootprint(plan,b);
  }
}
