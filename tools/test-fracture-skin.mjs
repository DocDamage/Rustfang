import './sculpt/preload.mjs';
import assert from 'node:assert/strict';
import {Vector3,SkinnedMesh,Skeleton,BoxGeometry,Bone,BufferAttribute,Raycaster} from 'three';
import {ALL_IDS} from '../src/config/fighters.js';
import {buildDriver} from '../src/drivers/rig.js';
import {clipFractures} from '../src/render/world/fracture-clip.js';
import {rangeFor} from '../src/render/world/fracture-skin.js';

const point=new Vector3();
let count=0;
for(const id of ALL_IDS)for(const alt of [false,true]){
  const rig=buildDriver(id,alt),{root,skeleton}=rig;
  root.position.set(7,-2,4);root.rotation.y=.61;
  root.updateMatrixWorld(true);
  root.traverse(m=>{
    if(!m.isSkinnedMesh)return;
    const g=m.geometry;
    if(m.morphTargetInfluences?.length)m.morphTargetInfluences[0]=.45;
    const v=g.index?.getX(0)??0;
    m.getVertexPosition(v,point).applyMatrix4(m.matrixWorld);
    const {x,y,z}=point;
    clipFractures(m,[{x,z,y0:y-.047,y1:y+.047,hx:.06,hz:.05,yaw:.35}]);
    assert.notEqual(m.geometry,g,id);
    const {skinIndex:i,skinWeight:w,position:p}=m.geometry.attributes;
    assert.equal(i.count,p.count);assert.equal(w.count,p.count);
    for(const a of m.geometry.morphAttributes.position??[])assert.equal(a.count,p.count);
    for(let n=g.attributes.position.count;n<p.count;n++){
      let total=0;
      for(let k=0;k<4;k++){
        const joint=i.getComponent(n,k);
        assert(Number.isInteger(joint)&&joint<skeleton.bones.length);
        total+=w.getComponent(n,k);
      }
      assert(Math.abs(total-1)<1e-5);
      m.getVertexPosition(n,point);
      assert(Number.isFinite(point.lengthSq()));
    }
    count++;
  });
}
console.log('PASS posed cuts on',count,'skinned meshes across',ALL_IDS.length*2,'driver variants');
const g=new BoxGeometry(6,4,1),n=g.attributes.position.count;
g.setAttribute('skinIndex',new BufferAttribute(new Uint16Array(n*4),4));
g.setAttribute('skinWeight',new BufferAttribute(Uint8Array.from({length:n*4},(_,j)=>j%4===0?255:0),4,true));
g.userData.rigidSkin=true;
const bone=new Bone(),m=new SkinnedMesh(g);
m.add(bone);m.bind(new Skeleton([bone]));
bone.position.x=10;
clipFractures(m,[{x:10,z:0,hx:.8,hz:1,y0:-1,y1:1}]);
const ray=x=>new Raycaster(new Vector3(x,0,4),new Vector3(0,0,-1)).intersectObject(m);
assert(!ray(10).length&&ray(12).length);
bone.position.x=16;m.updateMatrixWorld(true);m.boundingSphere=null;
assert(!ray(16).length&&ray(18).length);
rangeFor(m,g.index.count);assert.equal(m.geometry.drawRange.count,m.geometry.index.count);
console.log('PASS detached opening follows the bone and respects the LOD index count');
import {armorRay} from '../src/render/armor-ray.js';
const actor={body:{x:16,y:0,z:0}},trace=armorRay(m,actor);
assert.equal(trace({x:16,y:0,z:4},0,0,-1,8),Infinity);
assert.equal(trace({x:18,y:0,z:4},0,0,-1,8),3.5);
actor.body.x=20;
assert.equal(trace({x:20,y:0,z:4},0,0,-1,8),Infinity);
assert.equal(trace({x:22,y:0,z:4},0,0,-1,8),3.5);
console.log('PASS projectile ray clears opening after movement and still hits surrounding armor');
