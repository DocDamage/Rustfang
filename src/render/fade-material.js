// Buildings in the way are printed as a loose screen of dots, the way a comic shows something you can see through.
import { MeshLambertMaterial } from 'three';
import { inked } from './ink/shared.js';
import { withNeon } from './neon.js';

const DOTS = `
uniform float uShow;

/** 1 inside a dot. The rows run at a slant, and the dots grow until they close up. */
float dots(vec2 p) {
  vec2 q = mat2(0.7071, 0.7071, -0.7071, 0.7071) * p * (6.2832 / (inkStroke * 1.25));
  float height = 0.5 + 0.25 * (cos(q.x) + cos(q.y));
  return smoothstep(-0.09, 0.09, height - 1.0 + uShow);
}
`;

const CLEAR = '  float dot = dots(gl_FragCoord.xy);\n  if (dot < 0.02) discard;';

/** `material.userData.show` runs from 0 (gone) to 1 (solid). It leaves no ink lines, so what is behind stays clean. */
export function createFadeMaterial(map) {
  const material = new MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false });
  const show = { value: 1 };
  material.userData.show = show;
  material.customProgramCacheKey = () => 'dotted-fade';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uShow = show;
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${DOTS}\nvoid main() {\n${CLEAR}`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = dot;');
  };
  return inked(withNeon(material));
}
