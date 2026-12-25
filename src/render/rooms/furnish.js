// Where the furniture of a room goes. The same room always comes out the same.
import { createRng } from '../../core/rng.js';

const QUARTER = Math.PI / 2;
const EDGE = 1.25; // things against a wall stand this far from its middle
const MIDDLE = 3.4; // the open floor starts this far in
// What stands in the open, how far apart, and what lines the walls.
const PLANS = {
  office: { step: [4.4, 4.1], groups: [[['desk', 0, 0, 0], ['chair', -0.3, 1.25, Math.PI]], [['desk', 0, 0, 0],
    ['chair', -0.1, 1.35, 2.7]], [['desk', 0, 0, 0], ['chair', -0.3, 1.25, 3.5]], [['board', 0, 0, 0.3]]],
    walls: ['cabinet', 'cabinet', 'waterCooler', 'copier', 'board', 'plant'] },
  shop: { step: [4.1, 3.5], groups: [[['shelf', 0, 0, 0]], [['shelf', 0, 0, 0]], [['shelf', 0, 0, 0]],
    [['rack', 0, 0, 0.4]], [['stack', 0, 0, 0.2]]], walls: ['freezer', 'freezer', 'till', 'drum', 'stack', 'shelf'] },
  flat: { step: [5.6, 5.4], groups: [
    [['sofa', 0, -1.3, 0], ['table', 0, 0.5, 0], ['telly', 0, 2.1, Math.PI]],
    [['table', 0, 0, 0], ['stool', -1.4, 0.2, 0], ['stool', 1.4, -0.1, 1], ['stool', 0.2, 1.2, 0.5]],
    [['bed', 0, 0, 0], ['wardrobe', 2.1, -1, -QUARTER]]],
    walls: ['wardrobe', 'plant', 'telly', 'sofa', 'plant', 'cabinet'] },
};
export const FURNITURE = ['desk', 'chair', 'cabinet', 'waterCooler', 'board', 'copier', 'shelf', 'till', 'freezer',
  'rack', 'drum', 'stack', 'sofa', 'bed', 'table', 'stool', 'telly', 'wardrobe', 'plant'];

/** Places for everything in storey `s`: { kind, x, y, z, yaw }. */
export function furnish(s, floorY) {
  const { box: b, group } = s.hull;
  const { step, groups, walls } = PLANS[s.kind];
  const rng = createRng(group.id * 53 + s.k * 7 + 3);
  const out = [];
  const put = (kind, x, z, yaw) => out.push({ kind, x, y: floorY, z, yaw });
  const [cols, rows] = [b.x1 - b.x0, b.z1 - b.z0].map((long, i) => Math.floor((long - MIDDLE * 2) / step[i]) + 1);
  const turned = rng.next() < 0.5;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      if (rng.next() < 0.14) continue;
      const cx = (b.x0 + b.x1) / 2 + (i - (cols - 1) / 2) * step[0];
      const cz = (b.z0 + b.z1) / 2 + (j - (rows - 1) / 2) * step[1];
      const yaw = (turned ? Math.PI : 0) + rng.range(-0.05, 0.05);
      const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
      for (const [kind, x, z, turn] of rng.pick(groups)) {
        put(kind, cx + x * cos + z * sin, cz - x * sin + z * cos, yaw + turn + rng.range(-0.08, 0.08));
      }
    }
  }
  for (const [ax, az, dx, dz, long, yaw] of [
    [b.x0, b.z0 + EDGE, 1, 0, b.x1 - b.x0, 0], [b.x0, b.z1 - EDGE, 1, 0, b.x1 - b.x0, Math.PI],
    [b.x0 + EDGE, b.z0, 0, 1, b.z1 - b.z0, QUARTER], [b.x1 - EDGE, b.z0, 0, 1, b.z1 - b.z0, -QUARTER]]) {
    for (let at = 2.6 + rng.range(0, 2); at < long - 2.4; at += rng.range(3, 5.6)) {
      put(rng.pick(walls), ax + dx * at, az + dz * at, yaw + rng.range(-0.06, 0.06));
    }
  }
  return out;
}
