// Ink for the whole crowd at once: points, bones and paint all come out of textures, by person.
import {faceVertex,moveJaw,faceFragment} from './folk-face.js';
import { Color, MeshDepthMaterial, MeshLambertMaterial, RGBADepthPacking } from 'three';
import { inked } from '../ink/shared.js';

const TOP = `
attribute vec2 strip;
attribute vec3 who;
uniform highp sampler2D folkPoints;
uniform highp sampler2D folkBones;
varying vec3 vPaint;
varying vec3 vRest;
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
const SKIN = `
ivec2 folkAt = ivec2(int(position.x + 0.5) * 2, int(who.x + 0.5));
vec4 folkPoint = texelFetch(folkPoints, folkAt, 0);
vec4 folkHang = texelFetch(folkPoints, folkAt + ivec2(1, 0), 0);
vec3 folkIds = vec3(floor(folkHang.y / 256.0), floor(mod(folkHang.y, 256.0) / 16.0), mod(folkHang.y, 16.0));
mat4 folkSkin = folkBone(folkIds.x) * folkHang.z + folkBone(folkIds.y) * folkHang.w
  + folkBone(folkIds.z) * max(0.0, 1.0 - folkHang.z - folkHang.w);
`;
const PLACE = `
vec3 transformed = (folkSkin * vec4(folkPoint.xyz, 1.0)).xyz;
vPaint = vec3(position.y, strip.x + folkPoint.w * strip.y, who.x);
vRest = folkPoint.xyz;
vTube = position.z;
vBatter = who.z;
`;
const FRAGMENT_TOP = `
#define INK_SPOT vRest
#define INK_FACE cross(dFdx(vRest), dFdy(vRest))
uniform lowp sampler2DArray folkPaint;
uniform vec3 folkBatter;
varying vec3 vPaint;
varying vec3 vRest;
flat varying float vTube;
flat varying float vBatter;
`;
const PAINT = `
vec3 folkArt = texture(folkPaint, vPaint).rgb;
float folkTone = dot(folkArt, vec3(0.3, 0.6, 0.1));
diffuseColor.rgb = mix(folkArt, folkBatter * (0.55 + 0.9 * folkTone), vBatter);
inkPart = 0.1 + 0.02 * vTube;
`;

/** `store` holds the textures; `batter` is the colour of anybody who has been fried. */
export function createFolkMaterials(store, bones, batter, ink) {
  const uniforms = { folkPoints: { value: store.points }, folkPaint: { value: store.paint },
    folkBones: { value: bones }, folkBatter: { value: new Color(batter) } };
  const faces=ink.faces;
  const place=faces?moveJaw+PLACE:PLACE;
  const paint=faces?PAINT.replace('texture(folkPaint, vPaint).rgb','expression()'):PAINT;
  const material = new MeshLambertMaterial();
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = (faces?faceVertex:'') + TOP + shader.vertexShader
      .replace('#include <beginnormal_vertex>',
        `${SKIN}\nvec3 objectNormal = mat3(folkSkin) * folkFacing(folkHang.x);`)
      .replace('#include <begin_vertex>', place);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${FRAGMENT_TOP}${faces?faceFragment:''}\nvoid main() {`)
      .replace('#include <color_fragment>', paint);
    if(faces)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(1.12,.94,.86),.74);\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey = () => faces?'folk-face':'folk';
  const shadow = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  shadow.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = (faces?faceVertex:'') + TOP + shader.vertexShader.replace('#include <begin_vertex>', SKIN + place);
  };
  shadow.customProgramCacheKey = () => faces?'folk-shadow-face':'folk-shadow';
  return { material: inked(material, ink), shadow };
}
