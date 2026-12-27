// Teaches the library's own materials to draw in ink. Every material writes two pictures at once: its colour, and a
// second one that says what each pixel belongs to, which the page uses to draw lines around things.
//   second picture: r which thing, g which part of it, b how strongly it is outlined, a glow
import { Color, ShaderChunk, ShaderLib } from 'three';
import { INK, MARK } from '../../config/ink.js';
import { TONE_BODY, TONE_TOP } from './tone-shader.js';

const TOP = `
layout(location = 1) out highp vec4 inkOut;
uniform float inkMark;
uniform float inkLine;
uniform float inkHaze;
float inkPart = 0.0;
float inkGlow = 0.0;
`;

const HAZE = `
#ifdef USE_FOG
  float hazy = smoothstep(fogNear, fogFar, vFogDepth);
  float layer = hazy * ${INK.bands.toFixed(1)};
  hazy = (floor(layer) + smoothstep(0.42, 0.58, fract(layer))) / ${INK.bands.toFixed(1)};
  gl_FragColor.rgb = mix(gl_FragColor.rgb, sRGBTransferOETF(vec4(fogColor, 1.0)).rgb, hazy * inkHaze);
#endif
#ifdef OPAQUE
  inkOut = vec4(inkMark / 255.0, inkPart, inkLine, inkGlow);
#else
  inkOut = vec4(0.0);
#endif
`;

const LIGHTING = /#include <lights_lambert_fragment>[\s\S]*?totalEmissiveRadiance;/;
let done = false;

/** Has to run before the first material is drawn. */
export function installInk() {
  if (done) return;
  done = true;
  ShaderChunk.clipping_planes_pars_fragment += TOP;
  ShaderChunk.colorspace_fragment = 'gl_FragColor = sRGBTransferOETF( gl_FragColor );';
  ShaderChunk.fog_fragment = HAZE;
  const { lambert } = ShaderLib;
  if (!LIGHTING.test(lambert.fragmentShader)) throw new Error('This version of the library lights things differently');
  lambert.fragmentShader = lambert.fragmentShader.replace(LIGHTING, () => TONE_BODY)
    .replace('void main() {', () => `${TONE_TOP}\nvoid main() {`);
  for (const name of ['basic', 'lambert', 'sprite', 'dashed', 'points']) {
    Object.assign(ShaderLib[name].uniforms, { inkMark: { value: MARK.plain }, inkLine: { value: 0 },
      inkHaze: { value: 1 } });
  }
  Object.assign(lambert.uniforms, { inkMark: { value: MARK.scenery }, inkLine: { value: 1 },
    inkCompact:{value:0},inkLift: { value: 0 }, inkPen: { value: new Color(INK.pen) } });
}
