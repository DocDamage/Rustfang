import {BufferAttribute,Vector3} from 'three';

// The alternate index order uses the same bind positions, material attributes, joints and shape keys.
// Append it only after material tagging and optical thickness have read the full-resolution surface.
export function addDistanceIndices(geometry,indices){
  const full=geometry.index;
  const packed=new Uint16Array(full.count+indices.length);
  packed.set(full.array);
  packed.set(indices,full.count);
  geometry.setIndex(new BufferAttribute(packed,1));
  geometry.setDrawRange(0,full.count);
  geometry.userData.closeCount=full.count;
}

export function distanceDraw(mesh,center){
  const g=mesh.geometry,n=g.userData.closeCount;
  if(!n)return;
  const position=new Vector3(),eye=new Vector3();
  function choose(_renderer,_scene,camera){
    position.setFromMatrixPosition(center.matrixWorld);
    eye.setFromMatrixPosition(camera.matrixWorld);
    const distance=camera.isPerspectiveCamera?position.distanceTo(eye):1;
    const scale=center.matrixWorld.getMaxScaleOnAxis();
    // Below a projected head height of about 5% of the view, use the lighter surface.
    const near=distance<Math.abs(camera.projectionMatrix.elements[5])*scale*2.8;
    g.setDrawRange(near?0:n,near?n:g.index.count-n);
  }
  // The same driver can appear in a portrait, a shadow pass and another player's viewport.
  mesh.onBeforeRender=mesh.onBeforeShadow=choose;
  mesh.onAfterRender=mesh.onAfterShadow=()=>g.setDrawRange(0,n);
}
