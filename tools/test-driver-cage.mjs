import assert from 'node:assert/strict';
import { Bone, BufferGeometry, Float32BufferAttribute, Group, Skeleton, SkinnedMesh, Vector3 } from 'three';
import { disposeCages, updateCages } from '../src/drivers/cage.js';

const points = [[0,0,0], [.08,0,0], [0,.08,0], [0,0,.08]];
const source = new BufferGeometry();
source.setAttribute('position', new Float32BufferAttribute(points.flat(), 3));
source.setAttribute('normal', new Float32BufferAttribute(points.flat(), 3));
source.setIndex([0,1,2,0,2,3,0,3,1,1,3,2]);
const original = source.attributes.position.array.slice();
function fixture(overrides = {}) {
  const root = new Group(), bone = new Bone(), bodyMesh = new SkinnedMesh(source);
  root.add(bodyMesh, bone);
  bodyMesh.bind(new Skeleton([bone]));
  const cage = {
    bone: 'chest', points, pins:[0], bindings:points.map((_, i) => [i, i, 1]),
    edges:[[0,1],[0,2],[0,3],[1,2],[2,3],[3,1]], tetrahedra:[[0,1,2,3]], ...overrides,
  };
  return { root, bodyMesh, bones:{ chest:bone }, physics:{ cages:[cage] } };
}
const sample = (rig, frame, quality = 'high', controls = {}, fps = 60) =>
  updateCages(rig, 1 / fps, frame / fps, quality, controls);
const pos = (rig, i) => new Vector3().fromBufferAttribute(rig.bodyMesh.geometry.attributes.position, i);

const a = fixture(), b = fixture();
sample(a,0,'low');
assert.equal(a.bodyMesh.geometry, source);
sample(a,1);
const local = a.bodyMesh.geometry;
assert.notEqual(local, source);
assert.equal(local.attributes.normal, source.attributes.normal);
assert.equal(local.index, source.index);
a.root.position.x = .05;
sample(a,2);
assert.ok(pos(a,1).x < original[3]);
assert.equal(pos(a,0).length(), 0);
assert.equal(b.bodyMesh.geometry, source);
assert.deepEqual(source.attributes.position.array, original);
const moved = pos(a,1);
updateCages(a,0,2/60,'high');
assert.ok(pos(a,1).equals(moved));
a.root.position.x += 4;
sample(a,3);
assert.deepEqual(local.attributes.position.array, original);
sample(a,4);
assert.ok(pos(a,2).y < original[7]);
sample(a,1);
assert.deepEqual(local.attributes.position.array, original);
sample(a,2);
updateCages(a,.35,1,'high');
assert.deepEqual(local.attributes.position.array, original);
let disposed = 0;
local.addEventListener('dispose', () => disposed++);
sample(a,61,'medium');
assert.equal(disposed,1);
assert.equal(a.bodyMesh.geometry,source);
assert.equal(a.cageState,null);
sample(a,62,'ultra');
a.reducedMotion=true;
sample(a,63,'ultra');
assert.equal(a.bodyMesh.geometry,source);
assert.equal(disposed,1);

function settled(def, controls={}, fps=60, quality='ultra') {
  const rig = fixture(def);
  for(let i=0;i<=fps;i++) sample(rig,i,quality,controls,fps);
  assert.ok(rig.bodyMesh.geometry.attributes.position.array.every(Number.isFinite));
  return rig;
}
const free = {edges:[], gravity:1, stiffness:700, pins:[0,1,3]};
const height = (def, controls, fps) => pos(settled({...free,...def}, controls, fps),2).y;
const soft = height({volume:0}), firm = height({volume:1});
assert.ok(Math.abs(firm-.08)<.00001 && soft < .07, 'signed tetrahedron volume retained');
assert.ok(Math.abs(height({volume:0},{gravity:0})-.08)<1e-6);
assert.ok(height({volume:0},{stiffness:2})>soft);
assert.ok(height({volume:0,mass:2})<soft);
assert.ok(height({volume:0,edges:[[0,2]]},{elasticity:0})>soft+.01);
for (const fps of [24,30,60,120]) assert.ok(Math.abs(height({volume:0},{},fps)-soft)<.001);
const contact = { ...free, radius:.039, volume:0 };
assert.ok(height(contact)>.0779 && height(contact,{collision:0})<.07);
const rotated = fixture({...free,volume:0,inertia:0});
rotated.root.rotation.z = Math.PI / 2;
for(let i=0;i<60;i++) sample(rotated,i);
assert.ok(pos(rotated,2).x<-.01, 'gravity follows world down in rotated bind space');
const overlap=fixture({...free,volume:0});
overlap.physics.cages.push(overlap.physics.cages[0]);
for(let i=0;i<=60;i++) sample(overlap,i,'ultra');
assert.ok(Math.abs(pos(overlap,2).y-soft)<1e-6,'overlapping bindings normalize');
const stress=fixture({...free,volume:0,stiffness:10,mass:10});
for(let i=0;i<300;i++){
  stress.root.position.z=Math.sin(i)*.4;
  sample(stress,i,'high',{damping:0,gravity:2});
  assert.ok(pos(stress,2).distanceTo(new Vector3(...points[2]))<.028001);
}
disposeCages(stress);
assert.deepEqual(source.attributes.position.array, original);
for(const def of [{bindings:[[999,0,1]]},{points:Array(129).fill([0,0,0])},{bone:'missing'},{edges:[[0,42]]}]){
  const rig=fixture(def);
  sample(rig,0);
  assert.equal(rig.bodyMesh.geometry,source);
}
console.log('PASS XPBD pins, inertia, signed volume, edge and collision constraints, quality, controls, instance isolation, teleports and frame rates');
