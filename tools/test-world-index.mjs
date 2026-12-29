import assert from 'node:assert/strict';
import { createWorldIndex, visibleGroups } from '../src/render/world/world-index.js';

const plan = {
  structures: [], parts: [], trees: [{ x: -30, z: 10 }, { x: 4020, z: 10 }],
  colliders: { bounds: { minX: -250, minZ: 0, maxX: 4250, maxZ: 1000 }, land: {} },
};
const first = { x: -50, z: 20 }, second = { x: 4050, z: 20 };
const rooms = [{}];
const index = createWorldIndex(plan, {}, rooms);
assert.equal(rooms.length, 0);
function visible(index, eye, other, field) {
  const areas = index.nearbyTerrain(eye, other, 40);
  return visibleGroups(index, eye, other, {}, 40, false, field, areas, new Map()).desired;
}
const solo = visible(index, first);
assert.equal(solo.get('-1,0').detail, true);
assert(!solo.has('20,0'));
const split = visible(index, first, second);
for (const key of ['-1,0', '20,0', 't-250,0', 't4000,0']) assert(split.has(key), key);
assert.equal(visible(index, first, second, {}).get('20,0').detail, false);

// A city index stores coordinates in quarter metres and owns its building chunks lazily.
const city = createWorldIndex({
  ...plan, trees: [], blocks: {}, streamTerrain: true,
  nyc: { xs: [80], zs: [40], index: { tiles: new Map([[0, [0]]]) } },
}, {}, []);
const eye = { x: 20, z: 10 };
assert.equal(city.groups.size, 0);
for (let pass = 0; pass < 2; pass++) {
  assert.deepEqual(visible(city, eye).get('0,0').area.indices, [0]);
}
assert(!index.groups.has('0,0'));
console.log('World index passed for solo, split screen, sports detail and repeated city visits.');
