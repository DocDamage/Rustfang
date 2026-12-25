// Neon signs: the lower half of the painted signs are glass tubes on dark boards, and burn with the beat of the music.
import { SHARED } from './ink/shared.js';

const TOP = 'uniform float inkNeon;\n';
const [LOW, HIGH] = ['0.1262', '0.2488']; // where the tubes are in the city's texture, from the bottom

const TUBES = `
if (vMapUv.y > ${LOW} && vMapUv.y < ${HIGH}) {
  vec3 tube = texture2D(map, vMapUv).rgb;
  float lit = smoothstep(0.16, 0.42, max(tube.r, max(tube.g, tube.b)));
  vec3 spill = textureLod(map, vMapUv, 4.5).rgb; // light on the board around each letter
  outgoingLight += spill * inkNeon * 0.75 * (1.0 - lit);
  outgoingLight = mix(outgoingLight, tube * (0.35 + 0.8 * inkNeon), lit);
}
`;

/** Call before the material is inked. */
export function withNeon(material) {
  const before = material.onBeforeCompile;
  const key = material.customProgramCacheKey;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.uniforms.inkNeon = SHARED.inkNeon;
    shader.fragmentShader = TOP + shader.fragmentShader.replace('#include <opaque_fragment>',
      `${TUBES}#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `neon-${key.call(material)}`;
  return material;
}
