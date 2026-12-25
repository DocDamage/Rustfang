// Decides where street furniture and rooftop odds and ends stand. The same seed always gives the same street.
import { CLUTTER, ROOF_MIX, STREET_MIX } from '../config/clutter.js';
import { createRng } from '../core/rng.js';
import { queryArea } from '../physics/colliders.js';
import { PAVEMENT_HEIGHT } from './layout.js';

const found = [];

export function pickFrom(mix, rng) {
  const total = mix.reduce((sum, [, weight]) => sum + weight, 0);
  let left = rng.next() * total;
  return mix.find(([, weight]) => (left -= weight) < 0)?.[0] ?? mix[0][0];
}

/** True when nothing solid rises above `y` within `gap` metres. */
export function isClear(colliders, x, y, z, gap) {
  const n = queryArea(colliders, x - gap, z - gap, x + gap, z + gap, found);
  for (let i = 0; i < n; i++) if (found[i].maxY > y + 0.3 && found[i].minY < y + 3) return false;
  return true;
}

/** Walks round a pavement's edge, facing the road. */
function linePavement([minX, minZ, maxX, maxZ], add, rng) {
  const { inset, spacing } = CLUTTER;
  const sides = [
    [minX + inset, minZ, 0, 1, maxZ - minZ, -Math.PI / 2], [maxX - inset, minZ, 0, 1, maxZ - minZ, Math.PI / 2],
    [minX, minZ + inset, 1, 0, maxX - minX, Math.PI], [minX, maxZ - inset, 1, 0, maxX - minX, 0],
  ];
  for (const [x, z, dx, dz, long, yaw] of sides) {
    for (let at = rng.range(3, 6); at < long - 3; at += rng.range(...spacing)) {
      add(pickFrom(STREET_MIX, rng), x + dx * at, PAVEMENT_HEIGHT, z + dz * at, yaw);
    }
  }
}

/** Everything as { kind, x, y, z, yaw }. */
export function placeClutter(city, pavements) {
  const rng = createRng(CLUTTER.seed);
  const { colliders } = city;
  const items = [];
  const add = (kind, x, y, z, yaw) => {
    if (isClear(colliders, x, y, z, 0.9)) items.push({ kind, x, y, z, yaw });
  };
  for (const pavement of pavements) linePavement(pavement, add, rng);
  for (const group of city.groups) {
    for (const b of group.boxes) {
      if (b.kind !== 'building' || b.y1 > 45) continue;
      const count = Math.min(CLUTTER.roofMost, Math.floor(((b.x1 - b.x0) * (b.z1 - b.z0)) / 110));
      for (let i = 0; i < count; i++) {
        add(pickFrom(ROOF_MIX, rng), rng.range(b.x0 + 2.5, b.x1 - 2.5), b.y1, rng.range(b.z0 + 2.5, b.z1 - 2.5),
          Math.floor(rng.next() * 4) * (Math.PI / 2));
      }
    }
  }
  return items;
}
