// MRT stores linear radiance and a separate machine ID, reflection weight and motion.
import { Color, ShaderChunk, ShaderLib } from 'three';
import { INK, MARK } from '../../../config/ink.js';
import { TONE_BODY, TONE_TOP } from './tone-shader.js';

const TOP = `
layout(location = 1) out highp vec4 inkOut;
uniform float inkMark;
uniform float inkLine;
uniform float inkHaze;
float inkPart = 0.0;
float surfaceReflect = 0.0;
vec2 motion = vec2(0.5);
float inkGlow = 0.0;
`;

const HAZE = `
#ifdef USE_FOG
  float distanceFade = smoothstep(fogNear, fogFar, vFogDepth);
  float haze = (1.0 - exp(-3.4 * distanceFade)) * inkHaze;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(fogColor, 1.0)).rgb, haze);
#endif
#ifdef OPAQUE
  inkOut = vec4(inkMark / 255.0, surfaceReflect, motion);
#else
  inkOut = vec4(0.0);
#endif
`;

const LIGHTING = /#include <lights_lambert_fragment>[\s\S]*?totalEmissiveRadiance;/;
// Some work-tree materials still declare helpers that reference the old
// shadow function. Their outgoing radiance comes from the gear lighting pass.
const compatibility = `
vec2 inkShadow(vec3 unused, float bias) {
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  return vec2(visibility(), 1.);
#else
  return vec2(1.);
#endif
}
`;
let done = false;

/** Has to run before the first material is drawn. */
export function installInk() {
  if (done) return;
  done = true;
  ShaderChunk.clipping_planes_pars_fragment += TOP;
  ShaderChunk.fog_fragment = HAZE;
  const { lambert } = ShaderLib;
  if (!LIGHTING.test(lambert.fragmentShader)) throw new Error('This version of the library lights things differently');
  lambert.fragmentShader = lambert.fragmentShader.replace(LIGHTING, () => 'float inkDark = 0.;\n' + TONE_BODY)
    .replace('void main() {', () => `${TONE_TOP}${compatibility}\nvoid main() {`);
  for (const name of ['basic', 'lambert', 'sprite', 'dashed', 'points']) {
    Object.assign(ShaderLib[name].uniforms, { inkMark: { value: MARK.plain }, inkLine: { value: 0 },
      inkHaze: { value: 1 } });
  }
  Object.assign(lambert.uniforms, { inkMark: { value: MARK.scenery }, inkLine: { value: 1 },
    inkCompact:{value:0},inkLift: { value: 0 }, inkPen: { value: new Color(INK.pen) } });
}
