import { MeshLambertMaterial } from 'three';
import { architecture } from './architecture.js';

/** `material.userData.show` runs from 0 (gone) to 1 (solid). It leaves no ink lines, so what is behind stays clean. */
export function createFadeMaterial(map) {
  const material = new MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false });
  const show = { value: 1 };
  material.userData.show = show;
  material.customProgramCacheKey = () => 'obstruction-fade';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uShow = show;
    shader.fragmentShader = 'uniform float uShow;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>', 'diffuseColor.a*=uShow;\n#include <opaque_fragment>');
  };
  return architecture(material);
}
