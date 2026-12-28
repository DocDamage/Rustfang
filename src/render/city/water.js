import { Mesh, MeshLambertMaterial, PlaneGeometry } from 'three';
import { CITY } from '../../config/city.js';
import { inked } from '../ink/shared.js';
import { waterShader } from '../water-surface.js';

export function createWater() {
  const material = new MeshLambertMaterial({ color: 0x101018 });
  material.onBeforeCompile = shader => waterShader(shader, true);
  material.customProgramCacheKey = () => 'city-waves';
  const mesh = new Mesh(new PlaneGeometry(360, 360, 180, 180), inked(material, { line: 0.6 }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = CITY.water;
  return mesh;
}
