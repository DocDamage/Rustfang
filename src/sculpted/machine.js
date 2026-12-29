// Machines as sculpts: clean paint and real metal under the shared linear light, in place of grime and chips.
import { Color, SRGBColorSpace } from 'three';
import { createMachineMaterial } from '../render/machine-material.js';
import { SCULPT_PAINT } from './light.js';

/** What every machine is built with. `shine` is how glossy a colour is and `wear` how metallic. */
const COMMON = {
  steel: { hex: 0xb4b8c2, shine: 0.7, wear: 0.85 }, iron: { hex: 0x62646d, shine: 0.52, wear: 0.7 },
  dark: { hex: 0x2b2a31, shine: 0.45, wear: 0.25 }, chrome: { hex: 0xffffff, shine: 0.97, wear: 1 },
  rubber: { hex: 0x26252a, shine: 0.3, wear: 0 }, seam: { hex: 0x131217, shine: 0.25, wear: 0 },
  glass: { hex: 0x18222e, shine: 1, wear: 0.12 }, cable: { hex: 0xb8291c, shine: 0.6, wear: 0 },
};
const BRIGHT_METAL = new Set(['brass', 'gold', 'copper', 'bronze', 'silver']);

/** Colours chosen by eye where the rule below is not enough. */
const OWN = {
  hellblock: { body: { hex: 0xff6408, shine: 0.92, wear: 0 }, shade: { hex: 0x9c2f0c, shine: 0.7, wear: 0 },
    lamp: { hex: 0xfff3d6 }, tail: { hex: 0xff2f18 } },
};

/** The drawing's paint is dulled by dust; this gives back some of its strength. */
function washed(hex) {
  const { h, s, l } = new Color(hex).getHSL({}, SRGBColorSpace);
  return new Color().setHSL(h, s > 0.25 ? Math.min(1, s * 1.2) : s, l, SRGBColorSpace).getHex();
}

function clean(name, look) {
  if (look.shine === undefined) return look; // a lamp
  if (COMMON[name]) return COMMON[name];
  const { hex, shine, skin } = look;
  if (BRIGHT_METAL.has(name)) return { hex: washed(hex), shine: 0.8, wear: 1 };
  if (skin === 'machined' || skin === 'polish') return { hex, shine: 0.72, wear: 0.85 };
  if (skin === 'cast' || skin === 'works') return { hex, shine: 0.4, wear: 0.35 };
  if (skin) return { hex: washed(hex), shine: 0.9, wear: 0 };
  return { hex, shine: Math.min(0.7, shine * 1.6 + 0.1), wear: 0 };
}

/** A machine's colours as clean paint, metal, cloth and rubber. */
export function sculptColours(id, colors) {
  const out = Object.entries(colors).map(([name, look]) => [name, clean(name, look)]);
  return { ...Object.fromEntries(out), ...OWN[id] };
}

const CLEAN = `
#include <color_fragment>
vec4 art = texture(skins, vec3(vSkin.xy, floor(vSkin.z + 0.5)));
diffuseColor.rgb = diffuseColor.rgb * (1.0 - art.a) + art.rgb;
float worn = grain(vLocal * 9.0) * 0.62 + grain(vLocal * 27.0) * 0.38;
float chipped = 0.0, filthy = 0.0;
// Parts from the garage have their edges here and no openness.
float sculptOpen = vCrease.x < 0.0 ? clamp(-vCrease.x - 0.02, 0.0, 1.0) : 1.0;
vec2 sculptFinish = vec2(vCrease.x < 0.0 ? vFinish.y : min(vFinish.y, 0.5) * step(vPaint, 0.5), vFinish.x);
inkPart = vPart;
`;

const RELIEF_WEAR = `
#include <color_fragment>
vec4 art = vec4(0.0);
if (vSkin.z < -0.5) {
  art = sculptPaint(sculptColour, vSkin.xy);
  diffuseColor.rgb = mix(diffuseColor.rgb, art.rgb, art.a);
} else {
  art = texture(skins, vec3(vSkin.xy, floor(vSkin.z + 0.5)));
  diffuseColor.rgb = diffuseColor.rgb * (1.0 - art.a) + art.rgb;
}
float worn = grain(vLocal * 9.0) * 0.62 + grain(vLocal * 27.0) * 0.38;
float chipped = 0.0, filthy = 0.0;
// Parts from the garage have their edges here and no openness.
float sculptOpen = vCrease.x < 0.0 ? clamp(-vCrease.x - 0.02, 0.0, 1.0) : 1.0;
vec2 sculptFinish = vec2(vCrease.x < 0.0 ? vFinish.y : min(vFinish.y, 0.5) * step(vPaint, 0.5), vFinish.x);
inkPart = vPart;
`;

const RELIEF_NORMAL = `
#include <normal_fragment_maps>
{
  vec3 q0 = dFdx(vViewPosition.xyz) * -1.0, q1 = dFdy(vViewPosition.xyz) * -1.0;
  vec2 s0 = dFdx(vSkin.xy), s1 = dFdy(vSkin.xy);
  vec3 sculptMap = texture2D(sculptRelief, vSkin.xy).xyz;
  if (vSkin.z < -0.5) {
    vec2 bump = (sculptMap.xy * 2.0 - 1.0) * vec2(sculptDepth, -sculptDepth) * faceDirection;
    vec3 a = cross(q1, normal), b = cross(normal, q0);
    vec3 T = a * s0.x + b * s1.x, B = a * s0.y + b * s1.y;
    float most = max(dot(T, T), dot(B, B));
    float size = most == 0.0 ? 0.0 : inversesqrt(most);
    float up = sqrt(max(0.05, 1.0 - dot(bump, bump)));
    normal = normalize(T * size * bump.x + B * size * bump.y + normal * up);
    sculptOpen = min(sculptOpen, sculptMap.z);
  }
}
`;

// Lacquer over paint, bare metal where the sculpt has it, and wounds and goo as on every other machine.
const FINISH = `
float gone = 0.0, wet = room ? 0.0 : climate.y * smoothstep(-0.26, 0.68, N.y);
#ifdef COATED
  gone = hurt.y;
  wet = max(wet, goo);
  ao *= 1.0 - hurt.x * 0.62;
#endif
float shine = clamp(sculptFinish.y, 0.0, 1.0) * (1.0 - gone * 0.6);
metal = mix(clamp(sculptFinish.x, 0.0, 1.0), 0.95, gone);
rough = clamp(1.0 - 0.82 * shine - wet * 0.2, 0.125, 0.95);
coat = max(wet * 0.82, (1.0 - metal) * smoothstep(0.76, 0.92, shine) * 0.9);
ao *= clamp(sculptOpen, 0.04, 1.0);
surfaceReflect = clamp(0.32 * metal + 0.27 * coat + 0.28 * wet, 0.0, 0.73);
`;

export function createSculptedMachine(skins, ink, marks, coat, sculptMaps = null) {
  const relief = Boolean(sculptMaps?.colour && sculptMaps?.relief);
  const material = createMachineMaterial(skins, { ...ink, line: 0 }, marks, coat, {
    wear: relief ? RELIEF_WEAR : CLEAN,
    finish: FINISH,
    light(shader) {
      if (relief) {
        shader.uniforms.sculptColour = { value: sculptMaps.colour };
        shader.uniforms.sculptRelief = { value: sculptMaps.relief };
        shader.uniforms.sculptDepth = { value: 1.25 };
      }
      const maps = relief
        ? 'uniform sampler2D sculptColour;\nuniform sampler2D sculptRelief;\nuniform float sculptDepth;\n' : '';
      let frag = shader.fragmentShader
        .replace('void main() {', `${maps}${SCULPT_PAINT}\nvoid main() {`);
      if (relief) frag = frag.replace('#include <normal_fragment_maps>', RELIEF_NORMAL);
      shader.fragmentShader = frag;
    },
  });
  if (relief) {
    const prevKey = material.customProgramCacheKey;
    material.customProgramCacheKey = () => `${prevKey.call(material)}-relief`;
  }
  return material;
}
