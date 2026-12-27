// Light rain, drawn as quick pen strokes. Every drop works out its own place, so nothing has to be moved by hand.
import {
  BufferAttribute, Color, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh,
  MeshBasicMaterial, Vector3,
} from 'three';
import { CITY } from '../config/city.js';
import { RAIN } from '../config/weather.js';
import { createRng } from '../core/rng.js';
import { SHARED } from './ink/shared.js';

const f = (v) => Number(v).toFixed(4);

const TOP = `
attribute vec4 drop;
uniform vec3 rainEye;
uniform float rainShelter;
uniform vec3 windFall;
uniform float inkTime;
uniform float landDrop[9];
uniform vec4 inkRoomLow[4];
uniform vec4 inkRoomHigh[4];
varying float vTone;

bool underRoof(vec3 p) {
  for (int i = 0; i < 4; i++) {
    if (all(greaterThan(p.xz, inkRoomLow[i].xz)) && all(lessThan(p, inkRoomHigh[i].xyz))) return true;
  }
  return false;
}
`;

// The street may have gone: then drops land on the black water instead.
const STREET = `
int streetCell = int(floor((flat2.x + 150.0) / 100.0)) + 3 * int(floor((flat2.y + 150.0) / 100.0));
bool onStreet = all(lessThan(abs(flat2), vec2(150.0)));
float street = onStreet ? max(${f(CITY.water)}, -landDrop[clamp(streetCell, 0, 8)]) : 0.0;
`;

const TONES = `
uniform vec3 rainPale;
uniform vec3 rainDark;
varying float vTone;
`;

const STROKE = `
vTone = drop.w;
vec3 box = vec3(${f(RAIN.reach * 2)}, ${f(RAIN.tall)}, ${f(RAIN.reach * 2)});
vec3 fall = windFall;
vec3 at = drop.xyz * box + fall * inkTime * ${f(RAIN.speed)} * (0.85 + 0.3 * drop.w);
at = mod(at - rainEye, box) - box * 0.5 + rainEye;
vec3 side = normalize(cross(at - rainEye, fall));
float far = distance(at, rainEye);
bool hidden = far < max(1.5, rainShelter) || at.y < rainEye.y - 14. || underRoof(at);
vec3 transformed = hidden ? vec3(0.0) : at - normalize(fall) * position.y * ${f(RAIN.long)} * (0.6 + 0.7 * drop.w)
  + side * position.x * max(${f(RAIN.wide)}, far * 0.0011);
`;

const SPLASH = `
vTone = drop.w;
float beat = inkTime / ${f(RAIN.splashTime)} + drop.w * 7.0;
float turn = floor(beat);
float age = fract(beat);
vec2 spot = fract(drop.xy + vec2(turn * 0.6180, turn * 0.7549)) * ${f(RAIN.splashReach * 2)};
vec2 flat2 = mod(spot - rainEye.xz, ${f(RAIN.splashReach * 2)}) - ${f(RAIN.splashReach)} + rainEye.xz;
${STREET}vec3 at = vec3(flat2.x, street + ${f(RAIN.puddle)}, flat2.y);
bool hidden = age > 0.75 || distance(at, rainEye) < rainShelter || underRoof(at + vec3(0.0, 0.5, 0.0));
float grow = 0.05 + age * 0.3;
vec3 crown = vec3(position.x, position.y * (1.2 - age), position.z) * grow;
vec3 transformed = hidden ? vec3(0.0) : at + crown;
`;

/** One stroke: a thin upright sliver, pointed at both ends. */
function strokeShape() {
  const geo = new InstancedBufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0.35, 0, -1, 0.35, 0, 0, 1, 0]), 3));
  geo.setIndex([0, 1, 2, 2, 1, 3]);
  return geo;
}

/** A little crown of spikes thrown up where a drop lands. */
function splashShape() {
  const points = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const lean = 1 + (i % 2) * 0.35;
    points.push(c * 0.45 - s * 0.13, 0, s * 0.45 + c * 0.13, c * 0.45 + s * 0.13, 0, s * 0.45 - c * 0.13,
      c * lean, 0.75 * lean, s * lean);
  }
  const geo = new InstancedBufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  return geo;
}

function spread(geo, count, rng) {
  const data = new Float32Array(count * 4);
  for (let i = 0; i < data.length; i++) data[i] = rng.next();
  geo.setAttribute('drop', new InstancedBufferAttribute(data, 4));
  geo.instanceCount = count;
  return geo;
}

function createLook(body, own, strength) {
  const material = new MeshBasicMaterial({ transparent: true, opacity: strength, depthWrite: false, side: DoubleSide,
    fog: false });
  const tones = { rainPale: { value: new Color(RAIN.color) }, rainDark: { value: new Color(RAIN.dark) } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, SHARED, own, tones);
    shader.vertexShader = TOP + shader.vertexShader.replace('#include <begin_vertex>', body);
    shader.fragmentShader = `${TONES}${shader.fragmentShader}`
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vTone < 0.24 ? rainDark : rainPale;');
  };
  material.customProgramCacheKey = () => (body === STROKE ? 'rain' : 'splash');
  return material;
}

export function createRain(scene) {
  const rng = createRng(31);
  const own = { windFall:{value:new Vector3()}, rainEye: { value: new Vector3() }, rainShelter: { value: 0 },
    landDrop: { value: new Float32Array(9) } };
  const group = new Group();
  const add = (geo, count, body, strength) => {
    const mesh = new Mesh(spread(geo, count, rng), createLook(body, own, strength));
    mesh.frustumCulled = false;
    mesh.renderOrder = 6;
    group.add(mesh);
    return mesh;
  };
  const drops = add(strokeShape(), RAIN.drops, STROKE, RAIN.strength);
  const splashes = add(splashShape(), RAIN.splashes, SPLASH, RAIN.strength * 1.3);
  scene.add(group);
  return {
    /** `roof` is how far away the nearest open air is: 0 when the camera is out in the rain. `land` is what drops. */
    update(eye, roof, land, wet = true, air) {
      group.visible = wet;
      if (!wet) return;
      own.windFall.value.set((air?.wx??3)/9,-1,(air?.wz??1)/9);
      drops.material.opacity=RAIN.strength*(air?.rain??1);
      splashes.visible=!!land?.drops;
      splashes.material.opacity=drops.material.opacity;
      if (land?.drops) own.landDrop.value.set(land.drops);
      else own.landDrop.value.fill(0);
      own.rainEye.value.copy(eye);
      own.rainShelter.value += (roof - own.rainShelter.value) * 0.2;
    },
    /** `share` of the drops to draw, for slower machines. */
    thin(share) {
      drops.geometry.instanceCount = Math.round(RAIN.drops * share);
      splashes.geometry.instanceCount = Math.round(RAIN.splashes * share);
    },
  };
}
