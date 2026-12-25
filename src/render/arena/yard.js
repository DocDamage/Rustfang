// Everything round the stunt arena that never changes: the ground, the walls, the crowd and the floodlights.
import { Group, Mesh, MeshBasicMaterial, MeshLambertMaterial } from 'three';
import { ARENA } from '../../config/arena.js';
import { ARENA_LOOK as HUE } from '../../config/arena-look.js';
import { BANNER, TILE } from './arena-atlas.js';
import { drawBeam, framed } from './boxes.js';
import { createMeshBuilder } from './mesh-builder.js';
import { createYardGround } from './yard-ground.js';
import { inked } from '../ink/shared.js';

const ROWS = 6; // of seating
const LIGHTS = [-1, -0.34, 0.34, 1];

/** One side of the stadium, drawn facing the middle. */
function drawSide(q, bulbs, side) {
  const yaw = (side * Math.PI) / 2;
  const { reach, wall, thick } = ARENA;
  // Across runs along the wall; `along` grows away from the middle.
  const place = framed({ x: 0, z: 0, yaw });
  const panels = Math.round((reach * 2) / 10);
  const wide = (reach * 2) / panels;
  const face = (a, b, y0, y1, out, hex, uv, shade = 1) => (
    q.quad([place(a, y0, out), place(b, y0, out), place(b, y1, out), place(a, y1, out)], hex, { uv, shade }));
  for (let i = 0; i < panels; i++) {
    const a = reach - i * wide;
    const b = a - wide;
    face(a, b, 0, 1.4, reach - 0.02, 0xffffff, TILE.hazard, 0.85);
    face(a, b, 1.4, wall - 5, reach, HUE.concrete, TILE.panel, i % 2 ? 0.92 : 1);
    face(a, b, wall, wall + 0.01, reach, HUE.dark, TILE.plain);
    q.quad([place(a, wall, reach), place(b, wall, reach), place(b, wall, reach + thick), place(a, wall, reach + thick)],
      HUE.concrete, { uv: TILE.panel });
    for (let row = 0; row < ROWS; row++) {
      const y = wall + row * 2.6;
      const out = reach + thick + row * 3.2;
      face(a, b, y, y + 2.6, out, 0xffffff, TILE.crowd, 0.92 - row * 0.03);
      q.quad([place(a, y + 2.6, out), place(b, y + 2.6, out), place(b, y + 2.6, out + 3.2), place(a, y + 2.6,
      out + 3.2)],
        HUE.plum, { shade: 0.8 });
    }
  }
  const boards = Math.floor((reach * 2) / 20);
  const span = (reach * 2) / boards;
  for (let i = 0; i < boards; i++) {
    const a = reach - i * span;
    face(a, a - span, wall - 5, wall, reach - 0.15, 0xffffff, BANNER[(i * 3 + side * 5) % BANNER.length]);
  }
  const back = reach + thick + ROWS * 3.2;
  const top = wall + ROWS * 2.6;
  for (const share of LIGHTS) {
    const [x, , z] = place(share * reach * 0.92, 0, back + 1);
    drawBeam(q, { x, z, yaw, hx: 1.1, hz: 1.1, y0: 0, y1: top + 26 });
    drawBeam(q, { x, z, yaw, hx: 6, hz: 0.8, y0: top + 26, y1: top + 33 }, HUE.dark, 'plain', 8);
    for (let i = 0; i < 8; i++) {
      const at = framed({ x, z, yaw });
      const cx = -4.4 + (i % 4) * 2.95;
      const cy = top + 27.4 + Math.floor(i / 4) * 3;
      bulbs.quad([at(cx + 1, cy, -0.9), at(cx - 1, cy, -0.9), at(cx - 1, cy + 2, -0.9), at(cx + 1, cy + 2, -0.9)],
      0xfff3cf);
    }
  }
}

/** Painted lines on the ground: a centre ring, a lap line and a start box. */
function paintGround(q) {
  const flat = (points, hex, shade = 1, uv = TILE.plain) => q.quad(points.map(([x, z]) => [x, 0.02, z]), hex, { shade,
  uv });
  const ring = (radius, wide, count, gap) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const b = ((i + 1 - gap) / count) * Math.PI * 2;
      const at = (angle, r) => [Math.sin(angle) * r, Math.cos(angle) * r];
      flat([at(a, radius), at(a, radius + wide), at(b, radius + wide), at(b, radius)], HUE.pale, 0.8);
    }
  };
  ring(20, 0.8, 40, 0);
  ring(108, 0.7, 90, 0.4);
  for (let i = 0; i < 10; i++) {
    const x = 10 - i * 2;
    flat([[x, -116], [x - 2, -116], [x - 2, -112], [x, -112]], 0xffffff, 0.85, TILE.checker);
  }
  for (const [x, z, r] of [[0, -78, 0], [11.5, -34, 0], [94, -112, 0], [48, -72, 0]]) {
    const place = framed({ x, z, yaw: r });
    q.quad([place(3, 0.02, -3), place(-3, 0.02, -3), place(-3, 0.02, 3), place(3, 0.02, 3)], HUE.ground,
      { shade: 1.05, uv: TILE.arrow });
  }
}

export function createYard(atlas) {
  const root = new Group();
  const paint = createMeshBuilder();
  paintGround(paint);
  const lines = new Mesh(paint.build(), inked(new MeshLambertMaterial({ map: atlas, vertexColors: true,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
  lines.receiveShadow = true;
  const q = createMeshBuilder();
  const bulbs = createMeshBuilder();
  for (let side = 0; side < 4; side++) drawSide(q, bulbs, side);
  const stands = new Mesh(q.build(), inked(new MeshLambertMaterial({ map: atlas, vertexColors: true })));
  stands.receiveShadow = true;
  root.add(createYardGround(), lines, stands, new Mesh(bulbs.build(), new MeshBasicMaterial({ vertexColors: true,
  fog: false })));
  return root;
}
