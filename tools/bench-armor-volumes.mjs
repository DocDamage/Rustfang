// Compare identical pose/strike sequences against a full triangle scan.
// This isolates melee query cost, not renderer performance.
import {BoxGeometry,BufferAttribute,Bone,SkinnedMesh,Skeleton} from 'three';
import {armorRay} from '../src/render/armor-ray.js';
import assert from 'node:assert/strict';

const g=new BoxGeometry(4,4,1,112,112,32);
const n=g.attributes.position.count;
g.setAttribute('skinIndex',new BufferAttribute(new Uint16Array(4*n),4));
g.setAttribute('skinWeight',new BufferAttribute(Float32Array.from({length:n*4},(_,i)=>+(i%4===0)),4));
const bone=new Bone(),mesh=new SkinnedMesh(g);
mesh.add(bone);mesh.bind(new Skeleton([bone]));
const f={body:{x:0,y:0,z:0}};
function run(blocks){
  g.userData.rigidSkin=blocks;
  const trace=armorRay(mesh,f),result=[];
  const start=performance.now();
  for(let k=0;k<80;k++){
    bone.rotation.y=Math.sin(.12*k)*.7;
    mesh.updateMatrixWorld(true);
    trace.refresh();
    const x=2.8*Math.sin(.23*k);
    result.push(trace.capsule(x,.4,-1.2,x+.07,.65,-.35,.16));
  }
  return {result,ms:performance.now()-start};
}
const samples=[[],[]];
for(let j=0;j<6;j++){
  const passes=(j%2?[true,false]:[false,true]).map(run);
  assert.deepEqual(passes[0].result,passes[1].result);
  if(j)for(let i=0;i<2;i++)samples[i].push(passes[(j%2)^i].ms);
}
const [full,blocked]=samples.map(s=>s.sort((a,b)=>a-b)[2]);
console.log({triangles:g.index.count/3,queries:80,full,blocked});
