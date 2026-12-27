import assert from 'node:assert/strict';
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,BoxGeometry,Vector3} from 'three';
import {drawRoad} from '../../src/render/road-detail.js';
import {visibleFleet,transitView} from '../../src/render/world/transit.js';
import {groundWindow} from '../../src/render/world/terrain.js';
import {createPool} from '../../src/effects/pool.js';

const origin=new Vector3(),far=new Vector3(900,0,0);
const fleet={focus:[[0,0]],buffer:[],cars:[{road:1,police:true,x:0,y:0,z:0,yaw:0}],count:1,floods:[],relics:[]};
assert.equal(visibleFleet(fleet,origin),fleet.buffer);
assert.equal(visibleFleet(fleet,origin,far),fleet.cars);
fleet.buffer=fleet.cars.slice();
const view=transitView(fleet);
view.update(origin);
const police=view.root.children[0];
assert.equal(police.children.length,3);
view.update(far);assert.ok(!police.visible);
view.update(origin);assert.equal(view.root.children.length,1);
fleet.cars.push({road:2});
assert.equal(visibleFleet(fleet,origin),fleet.cars);

const pool=createPool(new BoxGeometry(),new MeshBasicMaterial(),3,{
  hold:1,shy:false,shape:(k,b,scale)=>scale.setScalar(1),cell:(_,b)=>b.x
});
assert.equal(pool.mesh.count,0);
const camera={position:origin};
for(let x=1;x<=3;x++)pool.take(x, x,0,0,1,x===1?.05:3);
pool.update(.01,camera);
pool.update(.1,camera);
assert.equal(pool.mesh.count,2);
pool.take(4,4,0,0,1,1);
pool.update(.01,camera);
const mesh=pool.mesh;
assert.deepEqual([12,28,44].map(i=>mesh.instanceMatrix.array[i]),[4,2,3]);
assert.deepEqual([...mesh.geometry.attributes.cell.array],[4,2,3]);
pool.update(4,camera);assert.equal(mesh.count,0);

const source=new BufferGeometry();
source.setAttribute('position',new Float32BufferAttribute([0,0,0,.01,0,0,0,1,0,0,0,0,1,0,0,0,1,0],3));
source.setAttribute('skinIndex',new Float32BufferAttribute([0,0,0,0,0,0],1));
const body=new Mesh(source),model={body,source,limit:6};
assert.throws(()=>drawRoad([model],{render(){
  assert.equal(body.geometry.index.count,3);
  throw Error('draw failed');
}}),/draw failed/);
assert.equal(body.geometry,source);
source.userData.fractureRange=[0,3];
drawRoad([model],{render(){assert.equal(body.geometry,source);}});

const ground=new BufferGeometry(),area={x:0,z:0,w:800,l:800};
const full=Array.from({length:200*200*6},(_,i)=>i);
ground.setIndex(full);
groundWindow(ground,area,4,origin,null,195);
assert.ok(ground.drawRange.count<full.length/4);
assert.equal(ground.index.array[56*6],200*6);
groundWindow(ground,area,4,origin,{x:790,z:790},195);
assert.equal(ground.drawRange.count,full.length);
groundWindow(ground,area,4,far,null,195);
groundWindow(ground,area,4,origin,null,0);
assert.deepEqual([...ground.index.array],full);
console.log('PASS fleet coverage, lamps, particle reuse, armor restoration and split-screen ground');
