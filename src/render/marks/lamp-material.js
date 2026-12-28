import {rigidVertex} from '../rigid-shader.js';
// Lamps and embers: unshaded, unless they have been knocked out.
import { MeshBasicMaterial } from 'three';
import { inked } from '../ink/shared.js';
import { SMEAR_TOP, WOUND_VERTEX_SMEAR } from './wound-shader.js';

/** `marks` says which lamps of each part are gone. The first of a part's lamps sits on its own left. */
export function createLampMaterial(marks, ink) {
  const material = new MeshBasicMaterial({ vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.marks = { value: marks };
    shader.vertexShader = `${SMEAR_TOP}flat varying float vOut;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float gone = texelFetch(marks, ivec2(int(skinIndex.x), 2), 0).x;
        vOut = mod(floor(gone / (position.x > 0.0 ? 1.0 : 2.0)), 2.0);
        transformed.z -= vOut * 0.06;`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>${WOUND_VERTEX_SMEAR}`);
    shader.vertexShader=rigidVertex(shader.vertexShader);
    shader.fragmentShader = `flat varying float vOut;\n${shader.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.01, 0.018), vOut);`);
  };
  material.customProgramCacheKey = () => 'lamp';
  return inked(material, ink);
}
