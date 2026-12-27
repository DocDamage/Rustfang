import assert from 'node:assert/strict';
import {Mesh,Group,BoxGeometry,DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three';
import {cutIndex} from '../src/render/world/cut-index.js';
import {clipFractures} from '../src/render/world/fracture-clip.js';
import {unmatched} from './posed-edges.mjs';
const index=cutIndex(),source={cuts:[]};
function rebuild(x,z){
  const g=new Group(),trim=new Mesh(new BoxGeometry(6,4,.1),new MeshBasicMaterial({side:DoubleSide}));
  g.position.set(x,0,z);g.add(trim);g.updateMatrixWorld(true);
  const cuts=index.query(g);
  clipFractures(g,cuts);
  assert.equal(unmatched(trim),0);
  const ray=offset=>new Raycaster(new Vector3(x+offset,0,z+3),new Vector3(0,0,-1)).intersectObject(g,true).length;
  return {cuts:cuts.length,center:ray(0),side:ray(2)};
}
for(const [x,z] of [[64,-64],[-45312,97152]]){
  const cut={x,z,y0:-.7,y1:.7,hx:.8,hz:.35,raw:true,yaw:.28};
  assert(rebuild(x,z).center);
  source.cuts.push(cut);index.track(source);index.track(source);
  for(let i=0;i<2;i++){
    const result=rebuild(x,z);
    assert(result.cuts===1&&!result.center&&result.side);
  }
  assert.equal(rebuild(x+30,z).cuts,0);
}
source.down=true;
assert.equal(rebuild(64,-64).cuts,0);
console.log('PASS neighbouring trim, negative cell boundaries, child translation, reload and retirement');
