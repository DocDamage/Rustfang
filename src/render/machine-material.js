import {rigidVertex} from './rigid-shader.js';
// Comic-book metal: hard-edged reflections, painted surface detail, grime, and paint chipped back along edges.
import { Color, MeshLambertMaterial } from 'three';
import { MARK } from '../config/ink.js';
import { GORE } from '../config/marks.js';
import { LOOK } from '../config/look.js';
import { inked } from './ink/shared.js';
import { COAT_PAINT, COAT_TOP } from './kit/ink-shader.js';
import {
  WOUND_FRAGMENT_INK, WOUND_FRAGMENT_PAINT, WOUND_FRAGMENT_TOP, WOUND_VERTEX_DENT, WOUND_VERTEX_SMEAR, WOUND_VERTEX_TOP,
} from './marks/wound-shader.js';

const VERTEX_TOP = `
attribute vec2 finish;
attribute vec3 skin;
attribute vec3 crease;
varying vec2 vFinish;
varying vec3 vLocal;
varying vec3 vSkin;
varying vec3 vCrease;
flat varying float vPart;
flat varying float vPaint;
`;
const VERTEX_BODY = `
vPaint = step(1.5, finish.y);
vFinish = vec2(finish.x, finish.y - 2.0 * vPaint);
vSkin = skin;
vCrease = crease;
vLocal = position;
vPart = 0.0;
#ifdef USE_SKINNING
vPart = fract(skinIndex.x * 0.381966 + 0.2);
vLocal += vec3(skinIndex.x * 3.7, skinIndex.x * 1.3, skinIndex.x * 2.1);
#endif
`;
const FRAGMENT_TOP = `
#define INK_SPOT vLocal
#define INK_FACE cross(dFdx(vLocal), dFdy(vLocal))
uniform vec3 chromeSky;
uniform vec3 chromeGround;
uniform vec3 chromeLine;
uniform vec3 grime;
uniform vec3 bareMetal;
uniform sampler2DArray skins;
varying vec2 vFinish;
varying vec3 vLocal;
varying vec3 vSkin;
varying vec3 vCrease;
flat varying float vPart;
flat varying float vPaint;

float hash3(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

float grain(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x);
  float b = mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x);
  float c = mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x);
  float d = mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x);
  return mix(mix(a, b, f.y), mix(c, d, f.y), f.z);
}

float edge(float at, float value) {
  float w = fwidth(value) + 0.002;
  return smoothstep(at - w, at + w, value);
}
`;
const FRAGMENT_WEAR = `
#include <color_fragment>
vec4 art = texture(skins, vec3(vSkin.xy, floor(vSkin.z + 0.5)));
diffuseColor.rgb = diffuseColor.rgb * (1.0 - art.a) + art.rgb;
#ifdef COATED
float filthy = min(1.0, vFinish.y * filth);
#else
float filthy = vFinish.y;
#endif
float worn, chipped;
if (inkCompact>.5) {
  worn=texture2D(inkNoise,vLocal.xy*.092+vLocal.z*.03).a;
  chipped=0.;
  diffuseColor.rgb*=1.-filthy*.12*worn;
} else {
worn = grain(vLocal * 9.0) * 0.62 + grain(vLocal * 27.0) * 0.38;
diffuseColor.rgb = mix(diffuseColor.rgb, grime, edge(1.0 - filthy * 0.42, worn) * 0.6);
diffuseColor.rgb *= 1.0 - edge(0.56, grain(vLocal * 3.1)) * filthy * 0.14;
float rim = min(vCrease.x, min(vCrease.y, vCrease.z));
float soft = fwidth(vLocal.x) + fwidth(vLocal.y) + fwidth(vLocal.z);
float reach = 0.034 * smoothstep(0.3, 0.8, grain(vLocal * 7.0)) * grain(vLocal * 38.0 + 7.0);
chipped = (1.0 - smoothstep(reach - soft * 0.5, reach + soft * 0.5, rim)) * step(0.05, vFinish.x);
diffuseColor.rgb = mix(diffuseColor.rgb, bareMetal * (0.4 + 0.6 * diffuseColor.rgb), chipped * 0.7);
}
float gloss = vFinish.x * (1.0 - art.a * 0.7);
inkPart = vPart;
`;
const FRAGMENT_SHINE = `
vec3 bounce = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
vec3 mirrored = mix(chromeGround, chromeLine, edge(-0.12, bounce.y));
mirrored = mix(mirrored, chromeGround * 1.7, edge(0.1, bounce.y));
mirrored = mix(mirrored, chromeSky, edge(0.3, bounce.y));
mirrored = mix(mirrored, chromeLine, edge(0.82, bounce.y));
float glint = edge(0.93, dot(bounce, normalize(vec3(0.41, 0.78, -0.48))));
float open = 1.0 - inkDark;
float polish = smoothstep(0.45, 1.0, gloss) * 0.72 * open;
outgoingLight = mix(outgoingLight, mirrored * (diffuseColor.rgb * 0.7 + 0.35), polish);
outgoingLight += chromeLine * glint * gloss * 0.55 * open;
outgoingLight += diffuseColor.rgb * edge(0.62, 1.0 - abs(dot(normal, normalize(vViewPosition)))) * gloss * 0.16;
`;
const OPAQUE = '#include <opaque_fragment>';

/** What every machine's goo is made of; the settings can turn it into something friendlier. */
export const GOO = { gooColor: { value: new Color(GORE.goo[0]) }, gooParty: { value: 0 } };

/**
 * `skins` is the array texture of painted surfaces, `ink` says how it is outlined, and `marks` is what has happened to
 * each part, for machines that can be hurt. `coat` holds the settings of the paint shop for those.
 */
export function createMachineMaterial(skins, ink = { mark: MARK.props }, marks = null, coat = {}, sculpt = null) {
  const material = new MeshLambertMaterial({ vertexColors: true });
  if (marks) material.defines = { COATED: '' };
  material.onBeforeCompile = (shader) => {
    for (const name of ['chromeSky', 'chromeGround', 'chromeLine', 'grime', 'bareMetal']) {
      shader.uniforms[name] = { value: new Color(LOOK[name]) };
    }
    shader.uniforms.skins = { value: skins };
    if (marks) Object.assign(shader.uniforms, GOO, coat, { marks: { value: marks } });
    const only = (text) => (marks ? text : '');
    shader.vertexShader = VERTEX_TOP + only(WOUND_VERTEX_TOP) + shader.vertexShader
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 objectNormalLocal = objectNormal;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>${VERTEX_BODY}${only(WOUND_VERTEX_DENT)}`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>${only(WOUND_VERTEX_SMEAR)}`);
    if(marks) shader.vertexShader=rigidVertex(shader.vertexShader);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${FRAGMENT_TOP}${only(COAT_TOP)}${only(WOUND_FRAGMENT_TOP)}\nvoid main() {`)
      .replace('#include <color_fragment>',
        (sculpt?.wear ?? FRAGMENT_WEAR) + only(COAT_PAINT) + only(WOUND_FRAGMENT_PAINT))
      .replace(OPAQUE, (sculpt ? '' : FRAGMENT_SHINE) + only(WOUND_FRAGMENT_INK) + OPAQUE);
    sculpt?.light(shader);
  };
  material.customProgramCacheKey = () => (marks ? 'machine-marked' : 'machine') + (sculpt ? '-sculpt' : '');
  return inked(material, ink);
}
