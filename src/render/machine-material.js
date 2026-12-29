import {AUTO_TOP,AUTO_ART,AUTO_FINISH,AUTO_ENVIRONMENT} from './automotive-shader.js';
import { motionMaterial } from './motion-vectors.js';
import {rigidVertex} from './rigid-shader.js';
// Layered paint, exposed alloy, abrasions and wet dirt. Coating follows the local panel frame.
import { Color, MeshLambertMaterial } from 'three';
import { MARK } from '../config/ink.js';
import { GORE } from '../config/marks.js';
import { LOOK } from '../config/look.js';
import { inked } from './ink/shared.js';
import { COAT_PAINT, COAT_TOP } from './kit/ink-shader.js';
import {
  WOUND_FRAGMENT_PAINT, WOUND_FRAGMENT_TOP, WOUND_VERTEX_DENT, WOUND_VERTEX_TOP,
} from './marks/wound-shader.js';

const VERTEX_TOP = `
flat varying float vFamily;
varying vec3 vRest;
uniform float bladeSweep,induction;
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
const SWEEP_NORMAL = `
#include <beginnormal_vertex>
float movingKind=floor(finish.x*.5);
vec3 hinge=vec3(0.);
mat3 turn=mat3(1.);
if(movingKind==14.||movingKind==15.){
  bool wipe=movingKind==14.;
  vec3 n=wipe?normalize(vec3(0.,-skin.x,1.)):vec3(1.,0.,0.);
  hinge=wipe?crease:vec3(0.,0.,.31);
  float a=wipe?bladeSweep*skin.y:.21+induction*1.21;
  float c=cos(a);
  mat3 skew=mat3(0.,n.z,-n.y,-n.z,0.,n.x,n.y,-n.x,0.);
  turn=c*mat3(1.)+sin(a)*skew+(1.-c)*outerProduct(n,n);
  objectNormal=turn*objectNormal;
}
vec3 objectNormalLocal = objectNormal;
`;
const VERTEX_BODY = `
vPaint = step(1.5, finish.y);
vFamily = floor(finish.x*.5);
vFinish = vec2(finish.x-2.*vFamily, finish.y - 2.0 * vPaint);
vRest = position;
vSkin = skin;
vCrease = crease;
vLocal = position;
vPart = 0.0;
if(vFamily==14.||vFamily==15.){
  transformed=hinge+turn*(position-hinge);
  vCrease=vec3(9.);
  vRest=transformed;
}
#ifdef USE_SKINNING
vPart = fract(skinIndex.x * 0.381966 + 0.2);
vLocal += vec3(skinIndex.x * 3.7, skinIndex.x * 1.3, skinIndex.x * 2.1);
#endif
`;
const FRAGMENT_TOP = AUTO_TOP+`
#define INK_SPOT vLocal
#define INK_FACE cross(dFdx(vLocal), dFdy(vLocal))
uniform samplerCube probeMap;
uniform float probeStrength;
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
${AUTO_ART}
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
float reach = 0.012 * smoothstep(0.3, 0.8, grain(vLocal * 7.0)) * grain(vLocal * 38.0 + 7.0);
chipped = (1.0 - smoothstep(reach - soft * 0.5, reach + soft * 0.5, rim)) * step(0.05, vFinish.x);
diffuseColor.rgb = mix(diffuseColor.rgb, bareMetal * (0.4 + 0.6 * diffuseColor.rgb), chipped * 0.7);
}
float gloss = vFinish.x * (1.0 - art.a * 0.7);
inkPart = vPart;
`;
const ENVIRONMENT=`
if(probeStrength>0.){
  vec3 incident=textureLod(probeMap,R,mix(rough,.145,coat)*6.5).rgb;
  skyRadiance=mix(skyRadiance,incident,.82);
  vec3 bounce=textureLod(probeMap,N,6.).rgb;
  diffuseSky=mix(diffuseSky,bounce,.27);
}
${AUTO_ENVIRONMENT}
`;
const FINISH = `
float clean=1.-clamp(filthy*worn*.9,0.,1.);
float exposed=chipped;
float wet=room?0.:climate.y*smoothstep(-.26,.68,N.y);
#ifdef COATED
  exposed=max(hurt.y,chipped);
  clean*=1.-vMark.w*.89;
  wet=max(wet,goo);
  ao*=1.-hurt.x*.62;
#endif
float polished=clamp(gloss,0.,1.);
float paint=vPaint*(1.-exposed);
metal=mix(smoothstep(.22,.84,polished)*.94,.23,paint);
metal=mix(metal,.95,exposed)*clean;
rough=mix(.81,.245,sqrt(polished));
rough=mix(rough,.36,paint*.85);
rough=clamp(rough+(fleck.r-.5)*.13+(1.-clean)*.35-wet*.28,.125,.95);
coat=max(wet*.82,paint*clean*.92);
vec2 screenFootprint=fwidth(plane);
float resolve=1.-smoothstep(.001,.011,max(screenFootprint.x,screenFootprint.y));
if(resolve>.001 && inkCompact<.5){
  vec3 grit=texture2D(inkNoise,plane*1.82).rgb;
  float spark=smoothstep(.66,.92,grit.b)*resolve;
  metal=mix(metal,.95,spark*paint);
  base*=1.+spark*paint*.46;
  rough*=1.-spark*paint*.45;
  vec3 grainDir=normalize(grit-vec3(.501)+vec3(.0001));
  N=normalize(N+grainDir*resolve*(.012+.054*spark));
}
float glass=float(vFamily==0.)*(1.-paint)*smoothstep(.35,.85,polished)
  *(1.-smoothstep(.034,.14,max(base.r,max(base.g,base.b))));
metal*=1.-glass;
coat=max(coat,glass);
rough=mix(rough,.121,glass);
${AUTO_FINISH}
surfaceReflect=clamp(.32*metal+.27*coat+.28*wet,0.,.73);
`;
/** What every machine's goo is made of; the settings can turn it into something friendlier. */
export const GOO = { gooColor: { value: new Color(GORE.goo[0]) }, gooParty: { value: 0 } };

/**
 * `skins` is the array texture of painted surfaces, `ink` says how it is outlined, and `marks` is what has happened to
 * each part, for machines that can be hurt. `coat` holds the settings of the paint shop for those.
 */
export function createMachineMaterial(skins, ink = { mark: MARK.props }, marks = null, coat = {}, sculpt = null) {
  const material = new MeshLambertMaterial({ vertexColors: true });
  material.userData.induction={value:0};
  if (marks) material.defines = { COATED: '' };
  material.onBeforeCompile = (shader) => {
    for (const name of ['grime', 'bareMetal']) {
      shader.uniforms[name] = { value: new Color(LOOK[name]) };
    }
    shader.uniforms.induction=material.userData.induction;
    shader.uniforms.skins = { value: skins };
    if (marks) Object.assign(shader.uniforms, GOO, coat, { marks: { value: marks } });
    const only = (text) => (marks ? text : '');
    shader.vertexShader = VERTEX_TOP + only(WOUND_VERTEX_TOP) + shader.vertexShader
      .replace('#include <beginnormal_vertex>', SWEEP_NORMAL)
      .replace('#include <begin_vertex>', `#include <begin_vertex>${VERTEX_BODY}${only(WOUND_VERTEX_DENT)}`);
    if(marks) shader.vertexShader=rigidVertex(shader.vertexShader);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${FRAGMENT_TOP}${only(COAT_TOP)}${only(WOUND_FRAGMENT_TOP)}\nvoid main() {`)
      .replace('#include <color_fragment>',
        (sculpt?.wear ?? FRAGMENT_WEAR) + only(COAT_PAINT) + only(WOUND_FRAGMENT_PAINT))
      .replace('// RF_FINISH', sculpt?.finish ?? FINISH)
      .replace('// RF_ENVIRONMENT',ENVIRONMENT);
    sculpt?.light(shader);
    if(marks)motionMaterial(material,shader);
  };
  material.customProgramCacheKey = () => (marks ? 'machine-marked' : 'machine') + (sculpt ? '-sculpt' : '');
  return inked(material, ink);
}
