import { BackSide, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';

// The shell supplies direction only. Weather and sunlight set the radiance.
export function createSky(){
  const geo=new SphereGeometry(480,48,24);
  const mesh=new Mesh(geo,new MeshBasicMaterial({side:BackSide,fog:false,depthWrite:false}));
  mesh.frustumCulled=false;
  // Opaque buildings write depth first, so covered pixels can skip the cloud march.
  mesh.renderOrder=990;
  return mesh;
}
