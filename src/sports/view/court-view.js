// What a real court is missing: an arc where none was painted, and a net that moves when the ball goes through it.
import { BufferGeometry, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments } from 'three';
import { HOOP } from '../play/basketball/court.js';
import { arcPath, chalk, ribbon } from './lines.js';

const RING = 0.2286, NET = { rows: 6, sides: 12, deep: 0.42 };

/** A net of cord. `kick` runs from 0 to 1 and out again as the ball goes through it. */
function net() {
  const g = new BufferGeometry(), count = NET.rows * NET.sides * 4;
  g.setAttribute('position', new Float32BufferAttribute(new Float32Array(count * 3), 3));
  const mesh = new LineSegments(g, new LineBasicMaterial({ color: 0xf6f0e0 }));
  mesh.frustumCulled = false;
  const spot = (row, i, kick) => {
    const u = row / NET.rows, a = ((i + row / 2) / NET.sides) * Math.PI * 2;
    const r = RING * (1 - 0.42 * u + 0.5 * kick * Math.sin(u * Math.PI));
    return [HOOP.x + Math.cos(a) * r, HOOP.y - u * NET.deep * (1 - 0.5 * kick * u), HOOP.z + Math.sin(a) * r];
  };
  mesh.shape = (kick) => {
    const { array } = g.attributes.position;
    let n = 0;
    for (let row = 0; row < NET.rows; row++) for (let i = 0; i < NET.sides; i++) for (const way of [0, -1]) {
      for (const p of [spot(row, i, kick), spot(row + 1, i + way, kick)]) {
        array.set(p, n);
        n += 3;
      }
    }
    g.attributes.position.needsUpdate = true;
  };
  mesh.shape(0);
  return mesh;
}

export function courtView({ field }) {
  const root = new Group(), cords = net();
  root.add(cords);
  if (field.paint) {
    const edge = Math.asin(Math.max(-1, (field.base - HOOP.z) / field.arc));
    root.add(ribbon(arcPath(HOOP.x, HOOP.z, field.arc, edge, Math.PI - edge), 0.1, chalk(0xfff3d5)));
  }
  return { root, update(game, now) {
    const age = now - (game.net ?? -9);
    // Courts with a net of their own only borrow this one while it is moving.
    cords.visible = Boolean(field.paint) || age < 0.7;
    cords.shape(age < 0.7 ? Math.max(0, Math.sin(Math.min(1, age / 0.7) * Math.PI * 3)) * (1 - age / 0.7) : 0);
  } };
}
