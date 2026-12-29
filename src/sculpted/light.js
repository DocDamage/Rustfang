// Material inputs for sculpts under the shared linear lighting: paint, folds, metal and gloss come from the model.
import { DoubleSide, MeshLambertMaterial, BackSide } from 'three';
import { inked } from '../render/ink/shared.js';

/** The place in the shared lighting where a surface says what it is made of. */
export const FINISH_HOOK = '// RF_FINISH';

/** Adds `code` at the finish of a shader, and says so when that place has moved. */
export function finishWith(shader, code) {
  if (shader.fragmentShader.split(FINISH_HOOK).length !== 2) throw new Error('Expected one finish in the lighting');
  shader.fragmentShader = shader.fragmentShader.replace(FINISH_HOOK, code);
}

// Bring back painted seams and small features lost to trilinear filtering.
// A softer mip supplies local contrast. Limit the correction in linear light
// to keep dark outlines clean and fade it out before subpixel detail crawls.
export const SCULPT_PAINT = `
vec4 sculptPaint(sampler2D atlas, vec2 uv) {
  float weight = 1.0 - smoothstep(9.0, 26.0, length(vViewPosition));
  vec4 paint = texture2D(atlas, uv, -0.38 * weight);
  vec3 broad = texture2D(atlas, uv, 0.85).rgb;
  vec3 limit = min(vec3(0.035), paint.rgb * 0.14);
  paint.rgb += clamp((paint.rgb - broad) * 0.28, -limit, limit) * weight;
  return paint;
}
`;

export const RELIEF = `
vec3 sculptMap = texture2D(sculptRelief, vMapUv).xyz;
{
  vec2 bump = (sculptMap.xy * 2.0 - 1.0) * vec2(sculptDepth, -sculptDepth) * faceDirection;
  vec3 q0 = dFdx(vViewPosition.xyz) * -1.0, q1 = dFdy(vViewPosition.xyz) * -1.0;
  vec2 s0 = dFdx(vMapUv), s1 = dFdy(vMapUv);
  vec3 a = cross(q1, normal), b = cross(normal, q0);
  vec3 T = a * s0.x + b * s1.x, B = a * s0.y + b * s1.y;
  float most = max(dot(T, T), dot(B, B));
  float size = most == 0.0 ? 0.0 : inversesqrt(most);
  float up = sqrt(max(0.05, 1.0 - dot(bump, bump)));
  normal = normalize(T * size * bump.x + B * size * bump.y + normal * up);
}
`;

const FINISH = `
metal = clamp(vFinish.x, 0.0, 1.0);
rough = clamp(1.0 - vFinish.y, 0.17, 0.98);
ao = clamp(sculptMap.z, 0.04, 1.0);
`;

/** A sculpt's material. `place` may change the shader further, for people drawn many at once. */
export function createSculptMaterial({ colour, relief }, ink = {}, place = null, key = '') {
  const material = new MeshLambertMaterial({ map: colour, side: DoubleSide, shadowSide: BackSide });
  const uniforms = { sculptRelief: { value: relief }, sculptDepth: { value: 1 } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'attribute vec4 finish;\nvarying vec2 vFinish;\nvoid main() {\n  vFinish = finish.xy;');
    place?.(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `uniform sampler2D sculptRelief;\nuniform float sculptDepth;\nvarying vec2 vFinish;
        ${SCULPT_PAINT}\nvoid main() {`)
      .replace('#include <map_fragment>', 'diffuseColor *= sculptPaint(map, vMapUv);')
      .replace('#include <normal_fragment_maps>', RELIEF);
    finishWith(shader, FINISH);
  };
  material.customProgramCacheKey = () => `sculpt${key}`;
  material.userData.dispose = () => {
    for (const map of [colour, relief]) { map?.image?.close?.(); map?.dispose(); }
    material.dispose();
  };
  return inked(material, { ...ink, line: 0 });
}
