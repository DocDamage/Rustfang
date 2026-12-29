// The sculpted pedestrians, all in one draw: everybody has the same points. Where those are, what is painted on them
// and how deep their folds go come out of textures, by person.
import { BackSide, DataArrayTexture, DataTexture, FloatType, InstancedBufferAttribute, InstancedBufferGeometry,
  LinearFilter, LinearMipmapLinearFilter, Mesh, MeshDepthMaterial, MeshLambertMaterial, NearestFilter, NoColorSpace,
  RGBADepthPacking, RGBAFormat, SRGBColorSpace } from 'three';
import { writeTorsoShift } from '../render/crowd/folk-spring.js';
import { PLACE, SKIN, TOP } from '../render/crowd/folk-material.js';
import { inked } from '../render/ink/shared.js';
import { SHADING } from '../render/ink/soft-light.js';
import { RELIEF, SCULPT_LIGHT } from './light.js';
import { splitPerson, unfold } from './people-file.js';
import { POINTS, SIZE, sharedBody } from './people-layout.js';

const WIDE = 4096; // texels in a row of the points
const LINES = Math.ceil(POINTS * 2 / WIDE);
const BREATH = 2; // people unpacked between one frame and the next

const swap = (code, from, to) => {
  if (!code.includes(from)) throw new Error(`The crowd's shader has changed: ${from}`);
  return code.replaceAll(from, to);
};
const POINT = `
int peopleAt = int(position.x + 0.5) * 2;
ivec2 folkAt = ivec2(peopleAt % ${WIDE}, int(who.x + 0.5) * ${LINES} + peopleAt / ${WIDE});`;
const HANG = `${swap(swap(SKIN, 'ivec2 folkAt = ivec2(int(position.x + 0.5) * 2, int(who.x + 0.5));', POINT),
  'folkHang.y', 'mod(folkHang.y, 4096.0)')}\nvPeopleGloss = floor(folkHang.y / 4096.0) / 15.0;\n`;
const PUT = swap(PLACE, '(position.y*512.-.5)/207.', `(position.y*${SIZE}.-.5)/247.`);
const VERTEX = `varying float vPeopleGloss;\n${TOP}`;
const FRAGMENT = `
uniform lowp sampler2DArray peopleColour;
uniform lowp sampler2DArray peopleRelief;
varying vec3 vPaint;
varying float vPeopleGloss;
flat varying float vTube;
`;
const PAINT = `
diffuseColor.rgb = texture(peopleColour, vPaint).rgb;
inkPart = 0.1 + 0.02 * vTube;
`;
const DEPTHS = swap(swap(RELIEF, 'texture2D(sculptRelief, vMapUv)', 'texture(peopleRelief, vPaint)'),
  'vMapUv', 'vPaint.xy');

/** Keeps the people in `names`, one to a layer. `half` is for phones. */
function createShelf(count, half) {
  const size = half ? SIZE / 2 : SIZE;
  const points = new DataTexture(new Float32Array(WIDE * LINES * count * 4), WIDE, LINES * count,
    RGBAFormat, FloatType);
  Object.assign(points, { minFilter: NearestFilter, magFilter: NearestFilter });
  const [colour, relief] = [SRGBColorSpace, NoColorSpace].map((colorSpace) => Object.assign(
    new DataArrayTexture(new Uint8Array(size * size * 4 * count), size, size, count),
    { colorSpace, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true,
      anisotropy: 4 }));
  return { points, colour, relief, size };
}

export function createSculptedPeople(root, names, layers, bones, most, { line = 0.42, ...ink }, half) {
  const shelf = createShelf(names.length, half);
  const uniforms = { folkPoints: { value: shelf.points }, folkBones: { value: bones },
    peopleColour: { value: shelf.colour }, peopleRelief: { value: shelf.relief }, sculptDepth: { value: 1 } };
  const material = new MeshLambertMaterial({ shadowSide: BackSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = VERTEX + shader.vertexShader
      .replace('#include <beginnormal_vertex>', `${HANG}\nvec3 objectNormal = mat3(folkSkin) * folkFacing(folkHang.x);`)
      .replace('#include <begin_vertex>', PUT);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${FRAGMENT}uniform float sculptDepth;\n${SCULPT_LIGHT}\nvoid main() {`)
      .replace('#include <color_fragment>', PAINT)
      .replace('#include <normal_fragment_maps>', DEPTHS)
      .replace(SHADING, 'inkSculpt(diffuseColor.rgb, normal, sculptMap.z, vec2(0.0, vPeopleGloss))');
  };
  material.customProgramCacheKey = () => 'sculpt-people';
  inked(material, { line, lift: 0.9, ...ink });
  const shadow = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: BackSide });
  shadow.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = VERTEX + shader.vertexShader.replace('#include <begin_vertex>', HANG + PUT);
  };
  shadow.customProgramCacheKey = () => 'sculpt-people-shadow';

  const body = sharedBody();
  const meshes = body.userData.triangles.map((index, i) => {
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute('position', body.attributes.position);
    geometry.setAttribute('strip', body.attributes.strip);
    for (const name of ['who', 'drape']) {
      geometry.setAttribute(name, new InstancedBufferAttribute(new Float32Array(most * 3), 3));
    }
    geometry.setAttribute('torsoShift', new InstancedBufferAttribute(new Float32Array(most * 4), 4));
    geometry.setIndex(index);
    geometry.instanceCount = 0;
    const mesh = new Mesh(geometry, material);
    Object.assign(mesh, { customDepthMaterial: shadow, castShadow: true, receiveShadow: true, frustumCulled: false,
      visible: false, name: i ? 'sculpted-people-far' : 'sculpted-people' });
    root.add(mesh);
    return mesh;
  });
  const places = new Map(); // layer of the ordinary crowd -> layer here, once they are ready

  async function load(name, at, pen) {
    const response = await fetch(new URL(`assets/sculpted/people/${name}.rfc`, document.baseURI));
    if (!response.ok) throw new Error(`${name} ${response.status}`);
    const person = splitPerson(await response.arrayBuffer());
    const stream = new Blob([person.body]).stream().pipeThrough(new DecompressionStream('gzip'));
    const rows = unfold(await new Response(stream).arrayBuffer());
    const images = await Promise.all([person.colour, person.relief].map((bytes) => createImageBitmap(
      new Blob([bytes], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })));
    shelf.points.image.data.set(rows, at * WIDE * LINES * 4);
    images.forEach((image, i) => {
      pen.drawImage(image, 0, 0, shelf.size, shelf.size);
      image.close();
      const texture = i ? shelf.relief : shelf.colour;
      texture.image.data.set(pen.getImageData(0, 0, shelf.size, shelf.size).data, at * shelf.size ** 2 * 4);
    });
    places.set(layers[at], at);
  }

  async function prepare() {
    if (typeof OffscreenCanvas === 'undefined') return;
    const pen = new OffscreenCanvas(shelf.size, shelf.size).getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < names.length; i += BREATH) {
      await Promise.all(names.slice(i, i + BREATH).map((name, k) => load(name, i + k, pen)
        .catch((error) => console.warn('No sculpt of', name, error))));
      await new Promise((done) => { setTimeout(done, 4); });
    }
    for (const texture of [shelf.points, shelf.colour, shelf.relief]) texture.needsUpdate = true;
  }

  return {
    prepare,
    begin() { for (const { geometry } of meshes) geometry.instanceCount = 0; },
    /** Draws somebody with the bones in `row`, unless there is no sculpt of them. `drape` is how their coat hangs. */
    put(layer, row, drape, far, shift, rest, sling) {
      const at = places.get(layer);
      const { geometry } = meshes[far ? 1 : 0];
      if (at === undefined || geometry.instanceCount >= most) return false;
      writeTorsoShift(geometry, shift, rest, sling);
      geometry.attributes.who.setXYZ(geometry.instanceCount, at, row, 0);
      geometry.attributes.drape.setXYZ(geometry.instanceCount, ...drape);
      geometry.instanceCount += 1;
      return true;
    },
    end() {
      for (const mesh of meshes) {
        mesh.visible = mesh.geometry.instanceCount > 0;
        mesh.geometry.attributes.torsoShift.needsUpdate = mesh.visible;
        mesh.geometry.attributes.who.needsUpdate = mesh.geometry.attributes.drape.needsUpdate = mesh.visible;
      }
    },
  };
}
