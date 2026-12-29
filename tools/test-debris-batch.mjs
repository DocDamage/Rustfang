import assert from 'node:assert/strict';
import {Scene,Vector3,Matrix4,Matrix3,Color,Quaternion,InstancedMesh,MeshLambertMaterial} from 'three';
import {LIMIT} from '../src/physics/debris.js';
import {debrisView} from '../src/render/debris-view.js';
import {fracturedShard,shardTurn} from '../src/render/debris-geometry.js';
import {shardMap} from '../src/render/debris-texture.js';

const scene=new Scene(),world={debris:{pieces:[]}};
const update=debrisView(scene,world),after=scene.children[0],geo=after.geometry;
const baseGeo=fracturedShard();
const before=new InstancedMesh(baseGeo,new MeshLambertMaterial({map:shardMap()}),LIMIT);
const size=baseGeo.attributes.position.count,indices=baseGeo.index.count;
const packets=(n)=>Array.from({length:n},(_,i)=>({
  body:{position:new Vector3(i*.16-1470,i*.054+3,4891+i*.22),
    quaternion:new Quaternion().setFromAxisAngle(new Vector3(1,2,3).normalize(),i*.07)},
  size:[.36+i*.01,.41+i*.005,.518-i*.002],age:i*.004,life:1,
  color:i%4?0xa08474:0x61564b,
}));
const t=new Matrix4(),s=new Vector3(),c0=new Color();
function run(pieces){
  world.debris.pieces=pieces;
  before.count=0;
  for(const p of pieces){
    if(p.fragment)continue;
    s.fromArray(p.size).multiplyScalar(Math.min(1,(p.life-p.age)*3));
    t.compose(p.body.position,p.body.quaternion,s).multiply(shardTurn(p.size,p.color));
    before.setMatrixAt(before.count,t);
    before.setColorAt(before.count++,c0.setHex(p.color));
  }
  update();
}
function compare(n){
  assert.equal(before.count,n);assert.equal(after.userData.physicalShards,n);
  assert.equal(geo.drawRange.count,n*indices);
  assert.equal(after.visible,n>0);
  const t=new Matrix4(),m=new Matrix3(),c=new Color(),pos=new Vector3(),nrm=new Vector3();
  let maxPosition=0,maxNormal=0;
  for(let i=0;i<n;i++){
    before.getMatrixAt(i,t);before.getColorAt(i,c);m.getNormalMatrix(t);
    for(let j=0;j<size;j++){
      const k=i*size+j;
      pos.fromBufferAttribute(baseGeo.attributes.position,j).applyMatrix4(t);
      const p=new Vector3().fromBufferAttribute(geo.attributes.position,k);
      maxPosition=Math.max(maxPosition,p.distanceTo(pos));
      nrm.fromBufferAttribute(baseGeo.attributes.normal,j).applyNormalMatrix(m);
      const normal=new Vector3().fromBufferAttribute(geo.attributes.normal,k);
      maxNormal=Math.max(maxNormal,normal.distanceTo(nrm));
      assert.equal(geo.attributes.uv.getX(k),baseGeo.attributes.uv.getX(j));
      assert.equal(geo.attributes.uv.getY(k),baseGeo.attributes.uv.getY(j));
      assert(Math.abs(geo.attributes.color.getX(k)-c.r)<1e-7);
      assert(Math.abs(geo.attributes.color.getY(k)-c.g)<1e-7);
      assert(Math.abs(geo.attributes.color.getZ(k)-c.b)<1e-7);
    }
    for(let j=0;j<indices;j++)assert.equal(geo.index.array[i*indices+j],baseGeo.index.array[j]+i*size);
  }
  assert(maxPosition<.0007&&maxNormal<1e-6,JSON.stringify({maxPosition,maxNormal}));
  return {n,triangles:n*indices/3,maxPosition,maxNormal};
}
const pieces=packets(LIMIT);
const saved=geo.attributes.position.array;
run([]);compare(0);
run(pieces);console.log(compare(LIMIT));
run(pieces.slice(12,23));console.log(compare(11));
pieces[0].fragment=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,1,1,0,0,0,1,0]);
run(pieces);console.log(compare(LIMIT-1));
assert.equal(scene.children.length,2);
const removed=scene.children[1];let dispose=0;
removed.geometry.addEventListener('dispose',()=>dispose++);
removed.material.addEventListener('dispose',()=>dispose++);
run([]);compare(0);
assert.equal(scene.children.length,1);
assert.deepEqual(dispose,2);
assert.equal(saved,geo.attributes.position.array);
assert.deepEqual(before.material.map.image.data,after.material.map.image.data);
assert(after.castShadow&&after.receiveShadow);
console.log('PASS shard geometry, instance parity and disposal');
