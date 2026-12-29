// Sculpted people in the crowd. They walk on the same bones as everybody else, straight out of the same texture, and
// from further away the ordinary model takes over again.
import { BackSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshDepthMaterial,
  RGBADepthPacking } from 'three';
import { SPRING_MASK, writeTorsoShift } from '../render/crowd/folk-spring.js';
import { fetchSculpted } from './file.js';
import { portraitLighting } from './rf117-light.js';
import { realismPilot, reviewAssetOf, reviewCast } from './realism.js';
import { createLinearPedestrian } from './pedestrian-surface.js';
import { createSculptMaterial } from './light.js';
import { createSculptedPeople } from './people.js';
import { handPalette, poseFingers } from './hand-pose.js';
import { isSculpted } from './switch.js';

const TOP = SPRING_MASK + `
attribute vec2 who;
uniform highp sampler2D fingerBones;
uniform highp sampler2D folkBones;
mat4 folkBone(float bone) {
  // RFS joints 11..42 are reserved for fingers. Feet follow them in
  // the file and live in body palette columns 11 and 12 at runtime.
  if (bone >= 43.) bone -= 32.;
  else if (bone >= 11.) {
    ivec2 point = ivec2(int(bone - 10.5) * 3, int(who.x + .5));
    return transpose(mat4(texelFetch(fingerBones, point, 0), texelFetch(fingerBones, point + ivec2(1, 0), 0),
      texelFetch(fingerBones, point + ivec2(2, 0), 0), vec4(0., 0., 0., 1.)));
  }
  ivec2 at = ivec2(int(bone + 0.5) * 3, int(who.x + 0.5));
  return transpose(mat4(texelFetch(folkBones, at, 0), texelFetch(folkBones, at + ivec2(1, 0), 0),
    texelFetch(folkBones, at + ivec2(2, 0), 0), vec4(0.0, 0.0, 0.0, 1.0)));
}
`;
const HANG = `
mat4 folkSkin = folkBone(skinIndex.x) * skinWeight.x + folkBone(skinIndex.y) * skinWeight.y
  + folkBone(skinIndex.z) * skinWeight.z + folkBone(skinIndex.w) * skinWeight.w;
`;
const ATTRIBUTES = 'attribute vec4 skinIndex;\nattribute vec4 skinWeight;\n';
const PUT = `
vec3 transformed = (folkSkin * vec4(position, 1.0)).xyz;
float chestWeight = dot(skinWeight, vec4(equal(skinIndex, vec4(1.))));
transformed -= torsoShift.xyz * chestWeight * (1. - torsoMotion(position.y));
// A single hem spans both legs. Preserve its width through a stride
// and carry the front over whichever knee is leading.
if (finish.z > 0.) {
  mat4 hips = folkBone(0.);
  vec3 forward = normalize(hips[2].xyz);
  float shin = dot(skinWeight, vec4(equal(skinIndex, vec4(8.))) + vec4(equal(skinIndex, vec4(10.))));
  vec4 axis = vec4(0., position.y, 0., 1.);
  vec3 l = mix((folkBone(7.)*axis).xyz, (folkBone(8.)*axis).xyz, shin);
  vec3 r = mix((folkBone(9.)*axis).xyz, (folkBone(10.)*axis).xyz, shin);
  vec3 panel = (l+r)*.5 + mat3(hips)*vec3(position.x,0.,position.z);
  panel += forward * abs(dot(l-r,forward)) * (finish.w-.5);
  transformed = mix(transformed, panel, finish.z);
}
`;

// Only these exact names have Tailor rigs and matching fallback layers.
export const TAILOR = new Set([
  'rf008d', 'rf011a', 'rf018c', 'rf054c', 'rf068a', 'rf091d', 'rf109a', 'rf117d',
  'rf126b', 'rf134b', 'rf157b', 'rf171d', 'rf197a', 'rf203c', 'rf239a', 'rf245b',
]);

// Realism review stays opt-in while the regular cast uses its existing assets.
for (const id of reviewCast) TAILOR.add(id);

// The two approved portraits use their original pedestrian bind pivots.
export const hasStreetSculpt = name => TAILOR.has(name) || name === 'rf001a' || name === 'rf035b';

/** `names` are the people about; `most` how many of one of them can be drawn at once. */
export function createSculptedFolk(root, names, bones, most, ink, half) {
  const people = new Map();
  let palette, animated, loading;
  const crowd = names.map((name, layer) => ({ name, layer })).filter(({ name }) => !hasStreetSculpt(name) && isSculpted('crowd', name));
  const many = crowd.length && createSculptedPeople(root, crowd.map(({ name }) => name),
    crowd.map(({ layer }) => layer), bones, most, ink, half);
  const wanted = names.map((name, layer) => ({ name, layer })).filter(({ name }) => hasStreetSculpt(name) || isSculpted('people', name));

  async function load({ name, layer }) {
    const { parts, colour, relief, info } = await fetchSculpted(reviewAssetOf(name));
    if (TAILOR.has(name) && (info.id !== name || !info.tailor || !info.rest)) throw Error('Wrong Tailor rig');
    if (info.fingers) palette ??= handPalette(most);
    const uniforms = { folkBones: { value: bones }, fingerBones: { value: info.fingers ? palette : bones } };
    const surface = realismPilot ? createLinearPedestrian : createSculptMaterial;
    const maps = { colour, relief, portrait: info.portraitSurface === 1,
      portraitFill: info.portraitFill === true, emissiveLenses: info.emissiveLenses === true,
      silverHair:name === 'mu-fog-index', matteHair:info.matteHair === true };
    const posed = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = ATTRIBUTES + TOP + shader.vertexShader
        .replace('#include <beginnormal_vertex>', `${HANG}\nvec3 objectNormal = mat3(folkSkin) * normal;`)
        .replace('#include <begin_vertex>', PUT);
    };
    const material = surface(maps, ink, posed, '-folk');
    if (!realismPilot && info.portraitSurface === 1) portraitLighting(material);
    const shadow = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: BackSide });
    shadow.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = 'attribute vec4 finish;\n' + ATTRIBUTES + TOP + shader.vertexShader.replace('#include <begin_vertex>', HANG + PUT);
    };
    shadow.customProgramCacheKey = () => 'sculpt-folk-shadow';
    const geometry = new InstancedBufferGeometry();
    geometry.index = parts.body.index;
    for (const [key, attribute] of Object.entries(parts.body.attributes)) geometry.setAttribute(key, attribute);
    geometry.setAttribute('torsoShift', new InstancedBufferAttribute(new Float32Array(most * 4), 4));
    geometry.setAttribute('who', new InstancedBufferAttribute(new Float32Array(most * 2), 2));
    geometry.instanceCount = 0;
    const mesh = new Mesh(geometry, material);
    Object.assign(mesh, { customDepthMaterial: shadow, castShadow: true, receiveShadow: true, frustumCulled: false,
      visible: false, name: `sculpted-${name}` });
    if (name === 'mu-fog-index' && info.smokeFrom > 0 && info.smokeFrom < geometry.index.count) {
      // The clear rain shell follows the same GPU skin and coat drape as its trim.
      // Its own draw composites over the opaque body without punching holes in it.
      const film = new InstancedBufferGeometry();
      film.index = geometry.index;
      for (const [key, attribute] of Object.entries(geometry.attributes)) film.setAttribute(key, attribute);
      film.setDrawRange(info.smokeFrom, geometry.index.count-info.smokeFrom);
      geometry.setDrawRange(0, info.smokeFrom);
      film.instanceCount = 0;
      const filmMaterial = surface({ ...maps, smokeFilm:true }, ink, posed, '-folk-film');
      if (!realismPilot) Object.assign(filmMaterial,{transparent:true,depthWrite:false,opacity:.37});
      filmMaterial.userData.dispose = () => filmMaterial.dispose();
      const shell = new Mesh(film, filmMaterial);
      Object.assign(shell,{name:'fog-index-smoke-shell',frustumCulled:false,receiveShadow:true});
      mesh.add(shell);
      mesh.userData.smokeGeometry = film;
    }
    mesh.userData.fingers = info.fingers;
    mesh.userData.rest = info.rest;
    root.add(mesh);
    people.set(layer, mesh);
  }

  return {
    rest: layer => people.get(layer)?.userData.rest,
    prepare: () => loading ??= Promise.all([many && many.prepare(),
      ...wanted.map((one) => load(one).catch((error) => console.warn('No sculpt', one, error)))]),
    begin() {
      if (many) many.begin();
      animated = false;
      for (const { geometry } of people.values()) geometry.instanceCount = 0;
    },
    /** Draws somebody with the bones in `row`, unless there is no sculpt of them. */
    put(layer, row, drape, far, grips, rest, mood, shift, sling) {
      const mesh = people.get(layer);
      if (!mesh) return many ? many.put(layer, row, drape, far, shift, rest, sling) : false;
      if (mesh.geometry.instanceCount >= most) return false;
      writeTorsoShift(mesh.geometry, shift, rest, sling);
      mesh.geometry.attributes.who.setXY(mesh.geometry.instanceCount, row, 0);
      if (mesh.userData.fingers) {
        poseFingers(palette, row, mesh.userData.fingers, bones, rest, grips, mood);
        animated = true;
      }
      mesh.geometry.instanceCount += 1;
      return true;
    },
    end() {
      if (many) many.end();
      if (animated) palette.needsUpdate = true;
      for (const mesh of people.values()) {
        if (mesh.userData.smokeGeometry) mesh.userData.smokeGeometry.instanceCount = mesh.geometry.instanceCount;
        mesh.visible = mesh.geometry.instanceCount > 0;
        mesh.geometry.attributes.torsoShift.needsUpdate = mesh.visible;
        mesh.geometry.attributes.who.needsUpdate = mesh.visible;
      }
    },
  };
}

