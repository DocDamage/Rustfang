// Ink for the whole crowd at once: points, bones and paint all come out of textures, by person.
import { SPRING_MASK } from './folk-spring.js';
import {faceVertex,moveJaw,faceFragment} from './folk-face.js';
import { Color, MeshDepthMaterial, MeshLambertMaterial, RGBADepthPacking } from 'three';
import { inked } from '../ink/shared.js';

export const TOP = SPRING_MASK + `
attribute vec2 strip;
attribute vec3 who;
attribute vec3 drape;
uniform highp sampler2D folkPoints;
uniform highp sampler2D folkBones;
varying vec3 vPaint;
flat varying float vTube;
flat varying float vBatter;
mat4 folkBone(float bone) {
  ivec2 at = ivec2(int(bone + 0.5) * 3, int(who.y + 0.5));
  return transpose(mat4(texelFetch(folkBones, at, 0), texelFetch(folkBones, at + ivec2(1, 0), 0),
    texelFetch(folkBones, at + ivec2(2, 0), 0), vec4(0.0, 0.0, 0.0, 1.0)));
}
vec3 folkFacing(float code) {
  vec2 e = vec2(floor(code / 256.0), mod(code, 256.0)) / 127.0 - 1.0;
  vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y));
  float t = max(-n.z, 0.0);
  n.xy += mix(vec2(t), vec2(-t), step(vec2(0.0), n.xy));
  return normalize(n);
}
`;
// Bones first: the normal is needed before the point is.
export const SKIN = `
ivec2 folkAt = ivec2(int(position.x + 0.5) * 2, int(who.x + 0.5));
vec4 folkPoint = texelFetch(folkPoints, folkAt, 0);
vec4 folkHang = texelFetch(folkPoints, folkAt + ivec2(1, 0), 0);
vec3 folkIds = vec3(floor(folkHang.y / 256.0), floor(mod(folkHang.y, 256.0) / 16.0), mod(folkHang.y, 16.0));
mat4 folkSkin = folkBone(folkIds.x) * folkHang.z + folkBone(folkIds.y) * folkHang.w
  + folkBone(folkIds.z) * max(0.0, 1.0 - folkHang.z - folkHang.w);
`;
export const PLACE = `
vec3 transformed = (folkSkin * vec4(folkPoint.xyz, 1.0)).xyz;
vec3 boneWeights = vec3(folkHang.zw, max(0., 1. - folkHang.z - folkHang.w));
float chestWeight = dot(boneWeights, vec3(equal(folkIds, vec3(1.))));
float keepShift = position.z < .5 ? torsoMotion(folkPoint.y) : 0.;
if (torsoShift.w < 0. && position.z == 2.) keepShift = 1.;
transformed -= torsoShift.xyz * chestWeight * (1. - keepShift);
// The front of a robe spans both knees. Interpolating left and right
// weights across the centre instead folds one panel through the other.
// Use the displacement of the leading leg in front, trailing leg behind.
if (position.z < .5 && drape.x > 0. && folkPoint.y < drape.x) {
  float shin = 1. - smoothstep(drape.y - .09, drape.y + .09, folkPoint.y);
  vec4 axis = vec4(0., folkPoint.y, 0., 1.);
  vec3 l = mix((folkBone(7.)*axis).xyz, (folkBone(8.)*axis).xyz, shin);
  vec3 r = mix((folkBone(9.)*axis).xyz, (folkBone(10.)*axis).xyz, shin);
  vec3 mid = (l+r)*.5;
  vec3 forward = normalize(folkBone(0.)[2].xyz);
  float swing = dot(l-r,forward);
  float side = cos(6.2831853 * (position.y*512.-.5)/207.);
  // The last ring is a single cap. Its duplicate points must move together.
  if (folkPoint.w > .99999) side = 0.;
  vec3 offset = (folkBone(0.)*vec4(folkPoint.x,0.,folkPoint.z,0.)).xyz;
  vec3 cloth = mid + offset + .52*forward*abs(swing)*sin(1.57*side);
  float lengthBelowWaist = max(.08,drape.x-drape.z);
  float fall = smoothstep(0., min(.14,lengthBelowWaist), drape.x-folkPoint.y);
  transformed = mix(transformed,cloth,fall);
} else if (position.z > 3.5 && drape.x > 0.) {
  // Keep hidden trouser rings inside the skirt. A floor-length robe
  // leaves only a sliver of the shoe on the sheet, often as wide as the
  // robe itself. Narrow that outline and tuck the lifted heel inside.
  float cover = smoothstep(drape.z-.045,drape.z+.065,folkPoint.y);
  float ankle = 1. - smoothstep(.08,.19,drape.z);
  vec2 scale = mix(vec2(1.),vec2(.76,.50),cover);
  if (ankle > 0.) {
    mat4 hips = folkBone(0.);
    float y = dot(transformed-hips[3].xyz, hips[1].xyz) / dot(hips[1].xyz, hips[1].xyz);
    float lift = smoothstep(drape.z-.025,drape.z+.045,y);
    scale = mix(scale, min(scale,mix(vec2(.66,.78),vec2(.54,.38),lift)), ankle);
  }
  transformed = (folkSkin*vec4(folkPoint.x*scale.x,folkPoint.y,folkPoint.z*scale.y,1.)).xyz;
}
vPaint = vec3(position.y, strip.x + folkPoint.w * strip.y, who.x);
vTube = position.z;
vBatter = who.z;
`;
const FRAGMENT_TOP = `
uniform lowp sampler2DArray folkPaint;
uniform vec3 folkBatter;
varying vec3 vPaint;
flat varying float vTube;
flat varying float vBatter;
`;
// Keep the mip footprint inside this part's atlas rectangle. Without the
// inset, a distant sleeve can sample the face or trousers next to it.
const SAMPLE = `
vec3 readCloth() {
  vec4 box = vTube < .5 ? vec4(0,0,208,256) : vTube < 1.5 ? vec4(208,0,416,84)
    : vTube < 2.5 ? vec4(416,0,512,128) : vTube < 3.5 ? vec4(416,128,512,256)
    : vTube < 4.5 ? vec4(208,84,312,256) : vec4(312,84,416,256);
  vec2 size = vec2(512.,256.);
  vec2 dx = dFdx(vPaint.xy), dy = dFdy(vPaint.xy);
  float footprint = max(length(dx*size),length(dy*size));
  float pad = clamp(footprint*.9,256./float(textureSize(folkPaint,0).x),12.);
  vec2 uv = clamp(vPaint.xy*size,box.xy+pad,box.zw-pad)/size;
  float limit = min(1.,12./max(footprint,.01));
  vec3 sampleRGB = textureGrad(folkPaint,vec3(uv,vPaint.z),dx*limit,dy*limit).rgb;
  // At a distance each inset samples a different side of the wrap.
  // Crossfade the two samples right at the join so they meet exactly.
  float px = vPaint.x*size.x;
  float edge = min(px-box.x,box.z-px);
  if (edge < pad+1.) {
    uv.x = (box.x+box.z)/size.x-uv.x;
    vec3 other = textureGrad(folkPaint,vec3(uv,vPaint.z),dx*limit,dy*limit).rgb;
    sampleRGB = mix(sampleRGB,other,.5*(1.-smoothstep(.5,pad+1.,edge)));
  }
  return sampleRGB;
}
`;
const PAINT = `
vec3 folkArt = texture(folkPaint, vPaint).rgb;
float folkTone = dot(folkArt, vec3(0.3, 0.6, 0.1));
diffuseColor.rgb = mix(folkArt, folkBatter * (0.55 + 0.9 * folkTone), vBatter);
inkPart = 0.1 + 0.02 * vTube;
`;

const HOUSE = 'diffuseColor.rgb * vec3(1.12, 0.94, 0.86)'; // the warm lamps of the clubs, for faces that talk

/** `store` holds the textures; `batter` is the colour of anybody who has been fried. */
export function createFolkMaterials(store, bones, batter, ink) {
  const uniforms = { folkPoints: { value: store.points }, folkPaint: { value: store.paint },
    folkBones: { value: bones }, folkBatter: { value: new Color(batter) } };
  const faces=ink.faces;
  const place=faces?moveJaw+PLACE:PLACE;
  const paint=PAINT.replace('texture(folkPaint, vPaint).rgb',faces?'expression()':'readCloth()');
  const material = new MeshLambertMaterial();
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = (faces?faceVertex:'') + TOP + shader.vertexShader
      .replace('#include <beginnormal_vertex>',
        `${SKIN}\nvec3 objectNormal = mat3(folkSkin) * folkFacing(folkHang.x);`)
      .replace('#include <begin_vertex>', place);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${FRAGMENT_TOP}${SAMPLE}${faces?faceFragment:''}\nvoid main() {`)
      .replace('#include <color_fragment>', paint);
    if (faces) shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',
      `outgoingLight = mix(outgoingLight, ${HOUSE}, 0.74);\n#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => faces?'folk-face':'folk';
  const shadow = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  shadow.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = (faces?faceVertex:'') + TOP + shader.vertexShader.replace('#include <begin_vertex>',
      SKIN + place);
  };
  shadow.customProgramCacheKey = () => faces?'folk-shadow-face':'folk-shadow';
  return { material: inked(material, ink), shadow };
}
