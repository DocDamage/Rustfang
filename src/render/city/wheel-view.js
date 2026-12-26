// The big wheel, turning: two rims, a web of spokes, dead bulbs among the live ones, and eight cabins.
import { Color, Group, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial } from 'three';
import { FERRIS } from '../../config/city.js';
import { LOOK } from '../../config/look.js';
import { UV } from '../atlas/atlas.js';
import { createFace, SIDES, wallOf } from '../building/face.js';
import { inked } from '../ink/shared.js';
import { createQuadBuilder } from '../quad-builder.js';
import { rod } from './round.js';

const HUES = [0x8a6aa6, 0xc99a3c, 0x5b918e, 0x9aa85c, 0xb87d5a, 0x7487b0, 0xd0c39a, 0x7d5f73];
const SPOKES = 24;
const DEEP = 2.75; // half the width of the wheel, just outside the cabins
const HANG = 1.7;
const matrix = new Matrix4();
const color = new Color();

function drawWheel(q) {
  const { radius: r, cars } = FERRIS;
  const at = (share, far, z) => [Math.sin(share * Math.PI * 2) * far, -Math.cos(share * Math.PI * 2) * far, z];
  for (const z of [-DEEP, DEEP]) {
    for (let i = 0; i < SPOKES * 2; i++) {
      const [a, b] = [i / (SPOKES * 2), (i + 1) / (SPOKES * 2)];
      rod(q, at(a, r, z), at(b, r, z), 0.17, i % 2 ? 0x4f7a78 : 0xd8cca6);
      if (i % 2) rod(q, at(a, r * 0.72, z), at(b + 1 / (SPOKES * 2), r * 0.72, z), 0.09, 0x4f7a78, 0.9);
      const [x, y] = at(a, r + 0.28, z);
      const s = 0.14;
      q.box({ x0: x - s, x1: x + s, y0: y - s, y1: y + s, z0: z - s, z1: z + s }, i % 3 ? 0xffe3a0 : 0x4a4752, 1.3,
        true);
    }
    for (let i = 0; i < SPOKES; i++) rod(q, at(i / SPOKES, 1, z), at(i / SPOKES, r, z), 0.07, LOOK.metal);
    for (let i = 0; i < 12; i++) rod(q, at(i / 12, 1.6, z), at((i + 1) / 12, 1.6, z), 0.4, LOOK.metalDark, 1.2);
  }
  for (let i = 0; i < cars; i++) rod(q, at(i / cars, r, -DEEP), at(i / cars, r, DEEP), 0.12, LOOK.metalDark);
  for (let i = 0; i < 6; i++) rod(q, at(i / 6, 1.6, -DEEP), at(i / 6, 1.6, DEEP), 0.2, LOOK.metal);
}

function drawCabin(q) {
  const [hx, hy, hz] = FERRIS.car;
  const b = { x0: -hx, x1: hx, y0: -hy, y1: hy, z0: -hz, z1: hz };
  for (const side of SIDES) {
    const { plane, from, to } = wallOf(b, side);
    const f = createFace(q, side, plane, from, to);
    f.panel(0, -hy, f.length, 0, 0, 0xffffff, 0.95);
    f.panel(0, 0, f.length, hy - 0.35, -0.12, 0xffffff, 0.9, UV.window(2, side === 'x+' ? 3 : 0));
    f.panel(0, hy - 0.35, f.length, hy, 0, 0xffffff, 1.1);
    for (const a of [0, f.length / 2 - 0.09, f.length - 0.18]) f.slab(a, 0, a + 0.18, hy - 0.35, -0.12, 0.05, 0xd8cca6);
    f.slab(0, -0.12, f.length, 0.06, 0, 0.1, 0xd8cca6);
    f.slab(0, -hy, f.length, -hy + 0.2, 0, 0.1, LOOK.metalDark);
  }
  q.floor(-hx, -hz, hx, hz, hy, 0xffffff, 1.15);
  q.quad([-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz], LOOK.metalDark);
  for (const z of [-hz, hz]) for (const x of [-hx * 0.8, hx * 0.8]) rod(q, [x, hy, z], [0, HANG, z], 0.07, LOOK.metal);
}

export function createWheelView(root, atlas) {
  const material = inked(new MeshLambertMaterial({ map: atlas, vertexColors: true }));
  const group = new Group();
  const [wheelQuads, cabinQuads] = [createQuadBuilder(), createQuadBuilder()];
  drawWheel(wheelQuads);
  drawCabin(cabinQuads);
  const wheel = new Mesh(wheelQuads.build(), material);
  const cabins = new InstancedMesh(cabinQuads.build(), material, FERRIS.cars);
  cabins.frustumCulled = false;
  for (const mesh of [wheel, cabins]) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  for (let i = 0; i < FERRIS.cars; i++) cabins.setColorAt(i, color.setHex(HUES[i % HUES.length]));
  const prisoner = new Group();
  const glass = new Mesh(cabinQuads.build(), inked(new MeshLambertMaterial({ color: 0xffc36c, emissive: 0xe87114 })));
  glass.scale.set(1.01, 1.01, 1.01);
  prisoner.add(glass);
  const silhouette = createQuadBuilder();
  for (const side of [-1, 1]) {
    const z = FERRIS.car[2] * side * 1.03;
    silhouette.box({ x0: -0.41, x1: 0.41, y0: -0.6, y1: 0.31, z0: z - 0.1, z1: z + 0.1 }, 0x17131a);
    silhouette.box({ x0: -0.28, x1: 0.28, y0: 0.31, y1: 0.85, z0: z - 0.1, z1: z + 0.1 }, 0x17131a);
  }
  prisoner.add(new Mesh(silhouette.build(), inked(new MeshLambertMaterial({ color: 0x17131a }))));
  group.add(prisoner);
  root.add(group);
  return {
    /** `state` is the simulated wheel, or null. */
    update(state) {
      group.visible = Boolean(state);
      if (!state) return;
      wheel.position.set(state.x, FERRIS.axle, state.z);
      wheel.rotation.set(0, state.yaw ?? 0, state.angle);
      prisoner.visible = Boolean(state.haunted);
      const captive = state.cars[0];
      prisoner.position.set(captive.x, captive.y, captive.z);
      state.cars.forEach((car, i) => cabins.setMatrixAt(i, matrix.makeTranslation(car.x, car.y, car.z)));
      cabins.instanceMatrix.needsUpdate = true;
    },
  };
}
