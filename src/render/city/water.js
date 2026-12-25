// The black water under the city: ink, with pale ripples that slide over each other and a few hard glints.
import { Mesh, MeshLambertMaterial, PlaneGeometry } from 'three';
import { CITY } from '../../config/city.js';
import { inked, SHARED } from '../ink/shared.js';

const SIZE = 900;

const RIPPLES = `
{
  vec2 spot = INK_SPOT.xz;
  float slow = floor(inkTime * 8.0) / 8.0;
  float a = texture2D(inkNoise, spot * 0.017 + slow * vec2(0.011, 0.006)).r;
  float b = texture2D(inkNoise, spot * 0.041 - slow * vec2(0.013, 0.019)).g;
  float level = a * 0.65 + b * 0.35;
  float soft = fwidth(level) * 1.2 + 0.0005;
  // Contour lines, thick near the crests and gone in the troughs.
  float band = abs(fract(level * 13.0) - 0.5);
  float line = 1.0 - smoothstep(0.05, 0.05 + soft * 14.0, band);
  line *= smoothstep(0.42, 0.62, level) * (1.0 - smoothstep(0.02, 0.09, fwidth(level * 13.0) * 0.4));
  vec3 away = normalize(INK_SPOT - cameraPosition);
  float glint = smoothstep(0.66, 0.67, level) * smoothstep(-0.5, -0.05, away.y);
  vec3 water = mix(vec3(0.018, 0.017, 0.03), vec3(0.09, 0.1, 0.15), smoothstep(0.35, 0.75, level));
  water = mix(water, vec3(0.5, 0.53, 0.56), line * 0.55);
  outgoingLight = mix(water, vec3(0.83, 0.8, 0.68), glint);
}
`;

export function createWater() {
  const material = new MeshLambertMaterial({ color: 0x101018 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.inkTime = SHARED.inkTime;
    shader.fragmentShader = `uniform float inkTime;\n${shader.fragmentShader}`.replace('#include <opaque_fragment>',
      `${RIPPLES}#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => 'black-water';
  const mesh = new Mesh(new PlaneGeometry(SIZE, SIZE), inked(material, { line: 0.6 }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = CITY.water;
  return mesh;
}
