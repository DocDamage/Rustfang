// Light for sculpts. Their form is real, so it is lit like clay on a stand: a soft key from the sun, a weak fill from
// beside the camera so that faces never go flat, sky above and ground below, dark corners, and a rim.
import { Color, DoubleSide, MeshLambertMaterial, BackSide } from 'three';
import { INK } from '../config/ink.js';
import { inked } from '../render/ink/shared.js';
import { SHADING } from '../render/ink/soft-light.js';

const flat = (hex, gain) => `vec3(${new Color(hex).multiplyScalar(gain).toArray().map((v) => v.toFixed(4)).join()})`;

export const SCULPT_LIGHT = `
/** What a polished surface sees: a bright sky, a dark line at the horizon and warm ground. */
vec3 sculptRoom(vec3 way, float blur) {
  float edge = mix(0.03, 0.55, blur);
  float up = smoothstep(-edge, edge, way.y - 0.02);
  vec3 sky = mix(vec3(1.0, 0.99, 0.96), vec3(0.46, 0.55, 0.68), smoothstep(0.02, 0.85 + blur, way.y));
  vec3 ground = mix(vec3(0.07, 0.06, 0.08), vec3(0.42, 0.35, 0.31), smoothstep(0.0, 0.8, -way.y));
  float lamp = smoothstep(0.93 - blur * 0.3, 0.985, dot(way, normalize(vec3(0.35, 0.72, 0.6))));
  return mix(ground, sky, up) + lamp * (1.0 - blur) * 0.9;
}

/** \`open\` is how much light gets into this spot, \`finish\` how metallic and how glossy it is. */
vec3 inkSculpt(vec3 art, vec3 n, float open, vec2 finish) {
  vec3 v = normalize(vViewPosition);
  vec3 place = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
  vec3 facing = normalize((vec4(n, 0.0) * viewMatrix).xyz);
  bool inside = inkIndoors(place);
  vec3 key = normalize((viewMatrix * vec4(0.34, 0.80, 0.50, 0.0)).xyz);
  float clear = 1.0;
  #if NUM_DIR_LIGHTS > 0
  if (!inside) key = directionalLights[0].direction;
  #endif
  float sun = dot(n, key);
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if (receiveShadow && inkCompact < 0.5 && sun > 0.0 && !inside) clear = inkShadow(vec3(0.0), 1.0).x;
  #endif
  float lit = smoothstep(-0.30, 0.95, sun) * mix(0.45, 1.0, clear);
  float fill = smoothstep(-0.35, 1.0, dot(n, normalize(vec3(-0.45, 0.50, 0.75))));
  vec3 day = inside ? vec3(1.0) : mix(vec3(1.0), inkSun / ${flat(INK.sun, INK.sunGain)}, 0.7);
  vec3 dusk = inside ? vec3(1.0) : mix(vec3(1.0), inkShadeTint / ${flat(INK.shade, INK.shadeGain)}, 0.6);
  vec3 light = mix(vec3(0.40, 0.37, 0.47) * dusk, vec3(1.12, 1.05, 0.95) * day, lit);
  light += fill * vec3(0.34, 0.33, 0.33) * dusk;
  light *= mix(vec3(0.88, 0.83, 0.80), vec3(1.05, 1.06, 1.09), 0.5 + 0.5 * facing.y);
  // Corners keep some of their own colour, or skin and cloth turn grey in the folds.
  vec3 corner = mix(vec3(0.30), vec3(1.0), open);
  light *= mix(corner, pow(corner, vec3(0.75, 1.0, 1.05)), 0.6);
  float metal = finish.x, gloss = finish.y;
  float graze = pow(1.0 - max(dot(n, v), 0.0), 4.0);
  vec3 way = normalize((vec4(reflect(-v, n), 0.0) * viewMatrix).xyz);
  vec3 seen = sculptRoom(way, 1.0 - gloss) * mix(day, dusk, 0.5) * mix(0.4, 1.0, open);
  float sharp = exp2(2.0 + gloss * 6.0);
  float glint = pow(max(dot(n, normalize(key + v)), 0.0), sharp) * clear * smoothstep(0.0, 0.2, sun)
    + 0.5 * pow(max(dot(n, normalize(normalize(vec3(-0.45, 0.50, 0.75)) + v)), 0.0), sharp);
  vec3 paint = art * light * (1.0 + 0.12 * smoothstep(0.78, 0.92, gloss));
  // Car paint has a coat of lacquer that mirrors the sky however it is looked at.
  float lacquer = smoothstep(0.78, 0.92, gloss);
  vec3 coat = mix(seen, seen * seen * seen, lacquer * 0.8) * (0.05 + 0.04 * lacquer + 0.75 * graze);
  coat = (coat + glint * 0.55 * day) * gloss * gloss;
  vec3 mirror = art * mix(seen, seen * seen * 1.25, gloss * gloss) * 1.3 + glint * 0.6 * day;
  float rim = graze * smoothstep(-0.2, 0.7, facing.y * 0.7 + 0.2) * open * 0.22;
  return mix(paint + coat, mirror, metal) + rim * day * vec3(1.0, 0.94, 0.86);
}
`;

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

/** Ink for a sculpt. `place` may change the shader further, for people drawn many at once. */
export function createSculptMaterial({ colour, relief }, { line = 0.42, ...ink } = {}, place = null, key = '') {
  const material = new MeshLambertMaterial({ map: colour, side: DoubleSide, shadowSide: BackSide });
  const uniforms = { sculptRelief: { value: relief }, sculptDepth: { value: 1 } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'attribute vec4 finish;\nvarying vec2 vFinish;\nvoid main() {\n  vFinish = finish.xy;');
    place?.(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `uniform sampler2D sculptRelief;\nuniform float sculptDepth;\nvarying vec2 vFinish;
        ${SCULPT_LIGHT}\n${SCULPT_PAINT}\nvoid main() {`)
      .replace('#include <map_fragment>', 'diffuseColor *= sculptPaint(map, vMapUv);')
      .replace('#include <normal_fragment_maps>', RELIEF)
      .replace(SHADING, 'inkSculpt(diffuseColor.rgb, normal, sculptMap.z, vFinish)');
  };
  material.customProgramCacheKey = () => `sculpt${key}`;
  material.userData.dispose = () => {
    for (const map of [colour, relief]) { map?.image?.close?.(); map?.dispose(); }
    material.dispose();
  };
  return inked(material, { line, lift: 0.9, ...ink });
}
