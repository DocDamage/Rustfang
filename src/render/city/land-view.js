// The ground, a slab for each block: road on top, paint on that, the floor of any pit, and the layers of a city that
// has been built on for too long down the sides, for when the next block along has gone.
import { BufferAttribute, BufferGeometry, Mesh, MeshLambertMaterial } from 'three';
import { CITY } from '../../config/city.js';
import { LOOK } from '../../config/look.js';
import { blockAt } from '../../physics/land.js';
import { nextTo } from '../../city/grid.js';
import { createRng } from '../../core/rng.js';
import { UV } from '../atlas/atlas.js';
import { createFace, SIDES } from '../building/face.js';
import { gritTexture } from '../canvas-textures.js';
import { withPuddles } from '../ink/puddles.js';
import { inked } from '../ink/shared.js';
import { createQuadBuilder } from '../quad-builder.js';
import { carve } from './carve.js';
import { paintBlock, paintCracks } from './road-paint.js';

const HALF = CITY.cell / 2;
const WEAVE = 5.45; // metres one tile of road grit covers
const TURN = [[1, 0], [0, -1], [-1, 0], [0, 1]]; // which way each side of road-paint's brush looks

function roadGeometry(rects) {
  const [position, normal, uv, index] = [[], [], [], []];
  for (const { x0, z0, x1, z1 } of rects) {
    const first = position.length / 3;
    for (const [x, z] of [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]) {
      position.push(x, 0, z);
      normal.push(0, 1, 0);
      uv.push(x / WEAVE, z / WEAVE);
    }
    index.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }
  const geo = new BufferGeometry();
  const set = (name, data, size) => geo.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
  set('position', position, 3);
  set('normal', normal, 3);
  set('uv', uv, 2);
  geo.setIndex(index);
  return geo;
}

/** Asphalt, hardcore, pipes and clay. */
function cutaway(q, { x, z }, rng) {
  const b = { x0: x - HALF, x1: x + HALF, z0: z - HALF, z1: z + HALF };
  const layers = [[0, -0.5, LOOK.asphalt, 0.7], [-0.5, -1.4, LOOK.pavement, 0.6], [-1.4, -3.4, 0x6a5344, 0.8],
    [-3.4, -6.2, 0x4c3f3c, 0.85], [-6.2, -26, 0x2d2830, 0.8]];
  for (const side of SIDES) {
    const alongX = side[0] === 'z';
    const plane = b[`${side[0]}${side[1] === '+' ? 1 : 0}`];
    const face = createFace(q, side, plane, alongX ? b.x0 : b.z0, alongX ? b.x1 : b.z1);
    layers.forEach(([top, low, hex, shade], n) => {
      const steps = n > 3 ? 1 : 20;
      const each = face.length / steps;
      for (let i = 0; i < steps; i++) {
        face.panel(i * each, low, (i + 1) * each, top, 0, hex, shade * rng.range(0.86, 1.12), UV.extra('gravel'));
      }
    });
    for (let i = 0; i < 9; i++) { // broken mains
      const [a, y, w] = [rng.range(3, face.length - 3), rng.range(-5.4, -1.6), rng.range(0.25, 0.7)];
      face.slab(a - w, y - w, a + w, y + w, 0, rng.range(0.4, 1.3), rng.pick([LOOK.metal, LOOK.tank, 0x7a5a3a]), 0.9);
      face.panel(a - w * 0.7, y - w * 0.7, a + w * 0.7, y + w * 0.7, 1.32, 0x0e0d12, 1);
    }
  }
}

/** Slimy concrete with a trickle of black water down the middle. */
function pitFloor(q, p) {
  q.tiles(p.x0, p.z0, p.x1, p.z1, -p.deep, 5, LOOK.pavement, 0.62, UV.wall(4));
  const [w, d] = [p.x1 - p.x0, p.z1 - p.z0];
  if (d > w) q.floor(p.x0 + w * 0.42, p.z0, p.x0 + w * 0.58, p.z1, 0.03 - p.deep, 0x15131c, 1);
  else q.floor(p.x0, p.z0 + d * 0.42, p.x1, p.z0 + d * 0.58, 0.03 - p.deep, 0x15131c, 1);
}

/** `roots[i]` is the group that carries everything on block i. Returns the cracks, to open as a block gives way. */
export function createLandView(roots, { plan }, solid) {
  const map = gritTexture(9, '#dedbd6', '#ffffff');
  const tar = inked(withPuddles(new MeshLambertMaterial({ map, color: LOOK.asphalt })));
  const flat = inked(new MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2,
    polygonOffsetUnits: -2 }));
  const show = (root, geometry, material) => {
    const mesh = new Mesh(geometry, material);
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };
  return plan.blocks.map((block, i) => {
    const { x, z } = block;
    const root = roots[i];
    const pits = plan.land.pits.filter((p) => blockAt((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2) === i);
    show(root, roadGeometry(carve({ x0: x - HALF, x1: x + HALF, z0: z - HALF, z1: z + HALF }, pits)), tar);
    const neighbours = nextTo(i);
    const paint = createQuadBuilder();
    paintBlock(paint, block, TURN.map(([dx, dz]) => !neighbours.some((n) => n.dx === dx && n.dz === dz)), 61 + i);
    show(root, paint.build(), flat);
    const body = createQuadBuilder();
    cutaway(body, block, createRng(300 + i));
    for (const p of pits) pitFloor(body, p);
    show(root, body.build(), solid);
    const cracks = createQuadBuilder();
    paintCracks(cracks, block, 900 + i);
    const mesh = show(root, cracks.build(), flat);
    mesh.visible = false;
    const all = mesh.geometry.index.count;
    return {
      /** 0 whole, 1 cracked all over. */
      open(share) {
        mesh.visible = share > 0;
        mesh.geometry.setDrawRange(0, Math.floor((all * Math.min(1, share)) / 6) * 6);
      },
    };
  });
}
