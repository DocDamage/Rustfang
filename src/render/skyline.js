// The skyline beyond the flood wall, standing in the water already.
import { Mesh, MeshLambertMaterial } from 'three';
import { CITY } from '../config/city.js';
import { LOOK } from '../config/look.js';
import { createRng } from '../core/rng.js';
import { UV } from './atlas/atlas.js';
import { createFace, SIDES, wallOf } from './building/face.js';
import { inked } from './ink/shared.js';
import { createQuadBuilder } from './quad-builder.js';

const TILE = 15; // metres of distant wall per block of painted windows

export function createSkyline(atlas) {
  const q = createQuadBuilder();
  const rng = createRng(404);
  for (let i = 0; i < 90; i++) {
    const angle = (i / 90) * Math.PI * 2 + rng.range(-0.05, 0.05);
    // Around a square, so that the corners of the city stay clear of them.
    const square = 1 / Math.max(Math.abs(Math.sin(angle)), Math.abs(Math.cos(angle)));
    const far = (CITY.reach + rng.range(40, 150)) * square;
    const x = Math.sin(angle) * far;
    const z = Math.cos(angle) * far;
    const w = rng.range(12, 24);
    const d = rng.range(12, 24);
    const h = rng.range(35, 70) + (rng.next() < 0.16 ? 45 : 0);
    const b = { x0: x - w, x1: x + w, y0: CITY.water, y1: h, z0: z - d, z1: z + d };
    const hex = rng.pick(LOOK.walls);
    for (const side of SIDES) tower(q, b, side, hex);
    q.floor(b.x0, b.z0, b.x1, b.z1, h, hex, 0.8);
    // Lift housings and tanks break up the roof line.
    const s = rng.range(2, 5);
    q.box({ x0: x - s, x1: x + s, y0: h, y1: h + rng.range(3, 8), z0: z - s, z1: z + s }, hex, 0.7);
  }
  return new Mesh(q.build(), inked(new MeshLambertMaterial({ map: atlas, vertexColors: true })));
}

function tower(q, b, side, hex) {
  const { plane, from, to } = wallOf(b, side);
  const face = createFace(q, side, plane, from, to);
  const across = Math.round(face.length / TILE);
  const rows = Math.round(b.y1 / TILE);
  const w = face.length / across;
  const h = (b.y1 - 2) / rows;
  for (let i = 0; i < across; i++) {
    for (let row = 0; row < rows; row++) {
      face.panel(i * w, row * h, (i + 1) * w, (row + 1) * h, 0, hex, 0.8, UV.extra('far'));
    }
  }
  face.panel(0, b.y1 - 2, face.length, b.y1, 0, hex, 0.95);
}
