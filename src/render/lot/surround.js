import { withPuddles } from '../ink/puddles.js';
// Everything round the back lot: oily ground, a tin fence, heaps of cars, containers, bulbs on strings, and the city.
import { Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry } from 'three';
import { ARENA_LOOK as HUE } from '../../config/arena-look.js';
import { LOT } from '../../config/lot.js';
import { createRng } from '../../core/rng.js';
import { BANNER, TILE } from '../arena/arena-atlas.js';
import { drawBeam, drawBlock, framed } from '../arena/boxes.js';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { inked } from '../ink/shared.js';
import { drawHeap } from './heap.js';

const TIN = [0x7d8a86, 0x8d6a52, 0x9a958a, 0x6f7a63, 0x75637f];
const BOXES = [0x8a4f3c, 0x4f6b6c, 0x8c7a45, 0x5a5168];
const TOWERS = 26;

/** Sheets of tin, no two the same height, held up by posts. */
function drawFence(q, rng) {
  const { reach, wall } = LOT;
  for (let side = 0; side < 4; side++) {
    const place = framed({ x: 0, z: 0, yaw: (side * Math.PI) / 2 });
    for (let at = -reach; at < reach - 0.1; at += 2.5) {
      const high = wall - rng.range(0.2, 1.7);
      const lean = rng.range(-0.1, 0.1);
      const [a, b] = [at + 2.5, at];
      q.quad([place(a, 0, reach), place(b, 0, reach), place(b, high + lean, reach), place(a, high - lean, reach)],
        rng.pick(TIN), { shade: rng.range(0.7, 0.98), uv: rng.next() < 0.5 ? TILE.planks : TILE.panel });
    }
    for (let at = -reach; at <= reach; at += 10) {
      const [x, , z] = place(at, 0, reach - 0.2);
      drawBeam(q, { x, z, yaw: 0, hx: 0.22, hz: 0.22, y0: 0, y1: wall + 0.6 }, HUE.dark);
    }
  }
  const back = framed({ x: 0, z: 0, yaw: Math.PI });
  for (const [across, banner] of [[15.2, 1], [-5.1, 6], [-25, 5]]) {
    q.quad([back(across + 4.7, 3, LOT.reach - 0.25), back(across - 4.7, 3, LOT.reach - 0.25),
      back(across - 4.7, 5.5, LOT.reach - 0.25), back(across + 4.7, 5.5, LOT.reach - 0.25)], 0xffffff,
    { uv: BANNER[banner] });
  }
}

function drawContainers(q) {
  const at = LOT.reach + 5;
  const stacks = [[-30, -at, 0.05, 3], [-12, -at, -0.04, 2], [22, -at - 1, 0.1, 3], [at, -22, 1.6, 2],
    [-at, -14, 1.5, 3],
    [-at, 12, 1.62, 2], [at, 16, 1.55, 3], [at, 32, 1.5, 1]];
  stacks.forEach(([x, z, yaw, count], i) => {
    for (let k = 0; k < count; k++) {
      drawBlock(q, { x: x + (k % 2) * 0.7, z, yaw: yaw + k * 0.05, hx: 6, hz: 1.7, y0: k * 3.4, y1: k * 3.4 + 3.35 },
        { hex: BOXES[(i + k) % BOXES.length], size: 1.7, band: false });
    }
  });
}

/** What can be seen of the city from here: dark blocks, and somebody still awake. */
function drawSkyline(q, lit, rng) {
  for (let i = 0; i < TOWERS; i++) {
    const angle = (i / TOWERS) * Math.PI * 2;
    const far = rng.range(88, 150);
    const spec = { x: Math.sin(angle) * far, z: Math.cos(angle) * far, yaw: angle, hx: rng.range(8, 15),
      hz: rng.range(8, 13), y0: 0, y1: rng.range(26, 84) };
    drawBlock(q, spec, { hex: 0x5c5468, size: 9, band: false });
    const place = framed(spec);
    for (let k = 0; k < 9; k++) {
      const [a, y] = [rng.range(-0.8, 0.8) * spec.hx, rng.range(0.25, 0.92) * spec.y1];
      lit.quad([place(a - 0.6, y, -spec.hz - 0.1), place(a - 0.6, y + 1.7, -spec.hz - 0.1),
        place(a + 0.6, y + 1.7, -spec.hz - 0.1), place(a + 0.6, y, -spec.hz - 0.1)], 0xd8b978);
    }
  }
}

/** Bulbs on sagging wires, over the turntable. */
function drawBulbs(q, lit) {
  const poles = [[-11, -34], [13.5, -34], [-9, -15.5], [11.5, -15.5]];
  for (const [x, z] of poles) drawBeam(q, { x, z, yaw: 0, hx: 0.12, hz: 0.12, y0: 0, y1: 7.4 }, HUE.dark, 'plain');
  for (const [from, to] of [[0, 1], [1, 3], [2, 0], [0, 3]]) {
    const [[x0, z0], [x1, z1]] = [poles[from], poles[to]];
    const count = 15;
    let last = null;
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const [x, z] = [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
      const y = 7.3 - Math.sin(t * Math.PI) * 1.2;
      if (last) {
        q.quad([[x, y, z], [last[0], last[1], last[2]], [last[0], last[1] + 0.05, last[2]], [x, y + 0.05, z]],
          HUE.dark);
        q.quad([[last[0], last[1], last[2]], [x, y, z], [x, y + 0.05, z], [last[0], last[1] + 0.05, last[2]]],
          HUE.dark);
      }
      last = [x, y, z];
      if (i === 0 || i === count) continue;
      const hue = [0xffd98a, 0xff9d5c, 0xffe9c0, 0x9fe0c8][i % 4];
      for (const [dx, dz] of [[0.1, 0], [0, 0.1]]) {
        const plane = [[x - dx, y - 0.26, z - dz], [x + dx, y - 0.26, z + dz], [x + dx, y - 0.04, z + dz],
          [x - dx, y - 0.04, z - dz]];
        lit.quad(plane, hue);
        lit.quad([...plane].reverse(), hue);
      }
    }
  }
}

/** Oil, chalk lines and a painted bay round the turntable. */
function drawGround(q, rng) {
  const flat = (x, z, hx, hz, yaw, hex, shade, uv = TILE.plain) => {
    const place = framed({ x, z, yaw });
    q.quad([place(hx, 0.02, -hz), place(-hx, 0.02, -hz), place(-hx, 0.02, hz), place(hx, 0.02, hz)], hex,
      { shade, uv });
  };
  for (let x = -36; x < 40; x += 8) {
    for (let z = -36; z < 40; z += 8) flat(x, z, 3.96, 3.96, 0, HUE.ground, rng.range(0.78, 1.02), TILE.panel);
  }
  for (const side of [-1, 1]) {
    flat(side * 5.2, -LOT.stand.z, 0.14, 5.2, 0, HUE.pale, 0.8);
    flat(0, -LOT.stand.z + side * 5.2, 5.2, 0.14, 0, HUE.pale, 0.8);
  }
  for (let i = 0; i < 3; i++) flat(0, -16 + i * 2.6, 1.2, 1.2, 0, HUE.pale, 0.7, TILE.arrow);
}

/** Drawn with the turntable to the north, then turned round so that the sun is on whatever stands on it. */
export function drawSurround(atlas) {
  const root = new Group();
  root.rotation.y = Math.PI;
  const rng = createRng(77);
  const q = createMeshBuilder();
  const paint = createMeshBuilder();
  const lit = createMeshBuilder();
  drawGround(paint, rng);
  drawFence(q, rng);
  drawContainers(q);
  drawSkyline(q, lit, rng);
  drawBulbs(q, lit);
  for (const [x, z, size] of [[-31, -47, 9], [-3, -48, 8], [13, -49, 11], [34, -46, 8], [-48, -30, 9], [49, 0, 9],
    [-49, 30, 10], [10, 49, 9]]) drawHeap(q, rng, x, z, size);
  const solid = (builder, more) => {
    const mesh = new Mesh(builder.build(), inked(withPuddles(new MeshLambertMaterial({ map: atlas,
      vertexColors: true, ...more }))));
    mesh.receiveShadow = true;
    return mesh;
  };
  const beyond = new Mesh(new PlaneGeometry(700, 700), inked(new MeshLambertMaterial({ color: 0x4d4852 })));
  beyond.rotation.x = -Math.PI / 2;
  beyond.position.y = -0.06;
  root.add(beyond, solid(q), solid(paint, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    new Mesh(lit.build(), new MeshBasicMaterial({ vertexColors: true, fog: false })));
  return root;
}
