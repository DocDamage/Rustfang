import assert from 'node:assert/strict';
import { Box3, Matrix4, Vector3 } from 'three';
import { fracturedShard, shardTurn } from '../src/render/debris-geometry.js';
import { shardMap } from '../src/render/debris-texture.js';

const geo=fracturedShard(),{position,normal}=geo.attributes;
const n=geo.index.count/3;
assert(n>12&&n<=40,'The batch needs a chipped mesh with a small triangle budget');
assert.deepEqual(Object.keys(geo.attributes).sort(),['normal','position','uv']);
assert.equal(geo.groups.length,0,'The shared material still has one draw');
assert(normal.array.every(Number.isFinite)&&position.array.every(Number.isFinite));

const edges=new Map();
const point=i=>new Vector3().fromBufferAttribute(position,i);
const label=v=>[v.x,v.y,v.z].map(n=>Math.round(n*1e6)).join(',');
let volume=0;
for (let i=0;i<geo.index.count;i+=3) {
  const indices=geo.index.array.slice(i,i+3);
  const [a,b,c]=Array.from(indices,point);
  const cross=b.clone().sub(a).cross(c.clone().sub(a));
  assert(cross.lengthSq()>1e-7,'Each face has a valid triangle');
  assert(cross.dot(a)>0,'Faces wind out from the origin');
  volume+=a.dot(b.clone().cross(c))/6;
  const unit=cross.normalize();
  for (const index of indices) {
    const faceNormal=new Vector3().fromBufferAttribute(normal,index);
    assert(Math.abs(faceNormal.lengthSq()-1)<1e-6&&faceNormal.dot(unit)>.99999,
      'The normal is outward, unit length and flat across each triangle');
  }
  for (const [start,end] of [[a,b],[b,c],[c,a]]) {
    const u=label(start),v=label(end),key=[u,v].sort().join('/');
    const current=edges.get(key)??[0,0];
    current[0]++;
    current[1]+=u<v?1:-1;
    edges.set(key,current);
  }
}
assert([...edges.values()].every(([count,winding])=>count===2&&winding===0),'The welded surface is closed');
assert(volume>.58&&volume<.96,'Retain the bulk of each block without a box silhouette');

const turns=new Set();
for (let i=0;i<48;i++) {
  const size=[.18+i*.09,1.4,2.1-i*.025],tint=0x86796a;
  const turn=shardTurn(size,tint);
  assert.equal(turn,shardTurn(size.slice(),tint),'A replay uses the same fragment orientation');
  turns.add(turn);
}
assert.equal(turns.size,4);
for (const scale of [[1,1,1],[.18,2.4,1.6],[1.7,.16,.86],[2.9,.83,.13]]) for (const turn of turns) {
  const ground=scale[1]/2;
  const matrix=new Matrix4().makeScale(...scale).multiply(turn).setPosition(4,ground,-5);
  assert(matrix.determinant()>0,'Keep outward winding when varying orientation');
  const bounds=new Box3();
  for (let i=0;i<position.count;i++) bounds.expandByPoint(point(i).applyMatrix4(matrix));
  assert(bounds.min.distanceTo(new Vector3(4-scale[0]/2,0,-5-scale[2]/2))<1e-6,
    'The scaled fragment still touches the same collider planes and floor');
  assert(bounds.max.distanceTo(new Vector3(4+scale[0]/2,scale[1],-5+scale[2]/2))<1e-6);
}
const texture=shardMap(),again=shardMap();
assert(texture.generateMipmaps&&texture.minFilter!==texture.magFilter);
assert.deepEqual(texture.image.data,again.image.data,'Surface variation is deterministic');
assert(new Set(texture.image.data).size>30,'The atlas needs luminance variation');
for (let p=0;p<texture.image.data.length;p+=4) {
  const [r,g,b,a]=texture.image.data.subarray(p,p+4);
  assert(r===g&&g===b&&a===255,'The map preserves the instance tint hue');
}
assert(geo.attributes.uv.array.every(x=>x>0&&x<1),'All faces use a tile with a gutter');
texture.dispose();again.dispose();geo.dispose();
console.log('PASS closed shard surface, flat normals, vertex budget and collider extents across four aspect ratios');
