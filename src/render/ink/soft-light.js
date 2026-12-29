// Soft light for whoever is painted from a drawn sheet: the crowd and the drivers.
import { Color } from 'three';
import { INK } from '../../config/ink.js';

const daylight = (hex, gain) => `vec3(${new Color(hex).multiplyScalar(gain).toArray().map((v) =>
  v.toFixed(4)).join()})`;

// The sheets come with their shading and pen lines already drawn. Strokes and hard sunlight on top of those turn faces
// to mud, so people and drivers get one soft step from shade to light. It follows the local sun, even at night.
export const SOFT_LIGHT = `
vec3 inkSoft(vec3 art, vec3 normal) {
  vec3 place = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
  if (inkIndoors(place)) return art * vec3(1.0, 0.95, 0.88);
  float sun = 0.0;
  #if NUM_DIR_LIGHTS > 0
  sun = dot(normal, directionalLights[0].direction);
  #endif
  float lit = smoothstep(-0.15, 0.45, sun);
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if (receiveShadow && inkCompact < 0.5 && sun > 0.0) lit *= inkShadow(vec3(0.0), 1.0).x;
  #endif
  vec3 light = vec3(1.10, 1.05, 0.97) * mix(vec3(1.0), inkSun / ${daylight(INK.sun, INK.sunGain)}, 0.7);
  vec3 shade = vec3(0.80, 0.77, 0.90) * mix(vec3(1.0), inkShadeTint / ${daylight(INK.shade, INK.shadeGain)}, 0.6);
  return art * mix(shade, light, lit);
}
`;

/** What the ink says for the light on a spot, and what to put there instead. */
export const SHADING = 'inkShade(diffuseColor.rgb, normal, INK_SPOT, INK_FACE, inkDark)';
export const SOFT_CALL = 'inkSoft(diffuseColor.rgb, normal)';

/** Gives a material the soft light. Call it before `inked`. */
export function softly(material) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', `${SOFT_LIGHT}\nvoid main() {`)
      .replace(SHADING, SOFT_CALL);
  };
  material.customProgramCacheKey = () => 'soft';
  return material;
}
