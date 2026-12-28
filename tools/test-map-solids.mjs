import assert from 'node:assert/strict';
import {Mesh} from 'three';
import {createMeshBuilder} from '../src/render/arena/mesh-builder.js';
import {drawBeam,drawBlock,drawWedge} from '../src/render/arena/boxes.js';
import {unmatched} from './posed-edges.mjs';
import {clipFractures} from '../src/render/world/fracture-clip.js';
import {coastMesh} from '../src/render/world/coast-view.js';

let count=0;
function check(mesh,label,x,y,z){
  assert.equal(unmatched(mesh),0,label+' before cut');
  const before=mesh.geometry;
  clipFractures(mesh,[{x,z,y0:y-.6,y1:y+.6,hx:.69,hz:.82,yaw:.17}]);
  assert.notEqual(mesh.geometry,before,label+' missed');
  assert.equal(unmatched(mesh),0,label+' after cut');
  count++;
}
for(const build of [drawBeam,drawBlock,drawWedge]){
  for(const y0 of [-14,0,10])for(const yaw of [0,.57,1.31]){
    for(const [hx,hz] of [[1,1],[4.2,19.4],[22,1.7],[2.2,4.1]]){
      const q=createMeshBuilder(),x=31527,z=-25620;
      build(q,{x,z,hx,hz,yaw,y0,y1:y0+6});
      check(new Mesh(q.build()),build.name,x,y0,z);
    }
  }
}
console.log('PASS',count,'sealed blocks, ramps and beams across elevations');
for(const detail of [true,false])for(const kind of ['lighthouse','pavilion']){
  const a={kind,x:0,y:0,z:0,boxes:[],w:23,d:30,yaw:.22,carousel:{x:0,z:0,y:0}};
  const m=new Mesh(coastMesh([a],detail));
  if(kind==='lighthouse')check(m,kind,3,5,0);
  else check(m,kind,0,8.3,0);
}
console.log('PASS coastal landmarks at both levels of detail');
