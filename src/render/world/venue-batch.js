import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Venue furniture is static and regenerated from the cut log on reload.
// Bake surviving pieces back into room space so the lamps still light
// them in the same frame. Each fixture material needs just one draw.
export function batchVenueCuts(room){
  for(const batch of room.children){
    if(batch.isGroup){batchVenueCuts(batch);continue;}
    if(!batch.isInstancedMesh)continue;
    const pieces=batch.children.filter(m=>m.userData.splitInstance);
    const live=pieces.filter(m=>m.geometry.index.count);
    for(const m of live)m.geometry.applyMatrix4(m.matrix);
    const merged=live.length>1?mergeGeometries(live.map(m=>m.geometry)):null;
    for(const m of pieces){
      if(m===live[0]||(!merged&&m.geometry.index.count)){
        m.matrix.identity();m.matrixWorldNeedsUpdate=true;
        continue;
      }
      batch.remove(m);
      m.geometry.dispose();m.material.dispose();
    }
    if(merged){
      merged.userData.fractureSolid=true;
      live[0].geometry.dispose();
      live[0].geometry=merged;
    }
  }
}
