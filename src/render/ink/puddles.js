// Standing water on the road: flat pale shapes with the sky and the roof line in them, an inked edge, and rings where
// the rain lands. They give a dark street its light back.
import { Color } from 'three';
import { PUDDLES } from '../../config/weather.js';
import { SHARED } from './shared.js';

const n = (v) => Number(v).toFixed(4);
const vec = (hex) => `vec3(${new Color(hex).toArray().map(n).join()})`;

const WATER = `
{
  vec2 spot = INK_SPOT.xz;
  float broad = texture2D(inkNoise, spot * 0.0115).r;
  float ragged = texture2D(inkNoise, spot * 0.052).g;
  float level = broad * 0.74 + ragged * 0.26;
  float soft = fwidth(level) + 0.0004;
  // Worn paler where wheels run, darker where it is only wet.
  float worn = smoothstep(0.52 - soft, 0.52 + soft, texture2D(inkNoise, spot * 0.019 + 0.4).a);
  outgoingLight *= mix(1.0, ${n(PUDDLES.worn)}, worn);
  float wet = smoothstep(${n(PUDDLES.wet)} - soft, ${n(PUDDLES.wet)} + soft, level);
  outgoingLight *= mix(1.0, 0.8, wet);
  float pool = smoothstep(${n(PUDDLES.full)} - soft, ${n(PUDDLES.full)} + soft, level);
  if (pool > 0.0) {
    vec3 away = normalize(INK_SPOT - cameraPosition);
    float wave = texture2D(inkNoise, spot * 0.21 + floor(inkTime * 6.0) * 0.17).r - 0.5;
    float turn = atan(away.x, away.z) + wave * 0.1;
    float roofs = texture2D(inkNoise, vec2(turn * 0.31, 0.37)).r * 1.3 - 0.52;
    float up = -away.y + wave * 0.16;
    vec3 sky = mix(${vec(PUDDLES.low)}, ${vec(PUDDLES.high)}, step(0.4, up));
    vec3 water = mix(${vec(PUDDLES.roofs)}, sky, step(roofs, up));
    // Rings, each in its own square of water.
    vec2 cell = floor(spot * 1.35);
    float dice = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
    float age = fract(floor(inkTime * 12.0) / 12.0 * 1.15 + dice);
    float reach = length(fract(spot * 1.35) - 0.5 - (vec2(dice, fract(dice * 7.0)) - 0.5) * 0.4);
    float thin = fwidth(spot.x) + fwidth(spot.y);
    float ring = 1.0 - smoothstep(0.004 + thin, 0.012 + thin * 1.8, abs(reach - age * 0.34));
    float landed = step(age, 0.62) * step(0.45, fract(dice * 31.0)) * step(0.06, age);
    water = mix(water, vec3(0.93, 0.9, 0.86), ring * landed * (0.85 - age) * step(thin, 0.05));
    // Its edge, thick on one side and gone on the other.
    float rim = 1.0 - smoothstep(soft * 0.6, soft * (1.2 + 2.2 * ragged), level - ${n(PUDDLES.full)});
    water = mix(water, inkPen, rim * 0.9);
    outgoingLight = mix(outgoingLight, water, pool);
  }
}
`;

/** Call before the material is inked. */
export function withPuddles(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.inkTime = SHARED.inkTime;
    shader.fragmentShader = `uniform float inkTime;\n${shader.fragmentShader}`.replace('#include <opaque_fragment>',
      `${WATER}#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => 'puddles';
  return material;
}
