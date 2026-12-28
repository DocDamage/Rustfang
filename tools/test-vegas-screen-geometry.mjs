import assert from 'node:assert/strict';
import {Group} from 'three';
import {loadVegas} from '../src/stages/vegas/map.js';
import {vegasWorld} from '../src/stages/world/vegas.js';
import {drawVegas} from '../src/render/world/vegas-city.js';
import {facets,cutWall,wallPoint} from '../src/stages/vegas/walls.js';

await loadVegas();
const place=vegasWorld(),parts=place.parts.filter(p=>p.kind==='canopy');
assert.equal(parts.length,8);
function edges(detail){
  const g=new Group();
  drawVegas(g,{structures:[],parts},detail);
  assert.equal(g.children.length,8);
  let last;
  for(const [index,mesh] of g.children.entries()){
    const {position,bay,finish}=mesh.geometry.attributes;
    const left=[],right=[];
    for(let j=0;j<finish.count;j++){
      if(finish.getX(j)!==5)continue;
      const u=bay.getX(j),v=bay.getY(j);
      assert(u===index/8||u===(index+1)/8);
      assert(v>=0&&v<=1);
      (u===index/8?left:right).push([v,position.getX(j),position.getY(j),position.getZ(j)]);
    }
    assert.equal(left.length,64);
    if(last)assert.deepEqual(left,last);
    last=right;
    mesh.geometry.dispose();mesh.material.dispose();
  }
}
edges(true);edges(false);
const shell=place.blocks.get(place.vegas.buildings.findIndex(a=>a[0]===976405284));
shell.walls=facets(shell);
const i=52*12+11,wall=shell.walls[i],mid=(wall.low+wall.high)*.5;
assert(cutWall(wall,...wallPoint(wall,.5,mid),.8));
const g=new Group();
drawVegas(g,{structures:[shell],parts:[]},true);
const {bay}=g.children[0].geometry.attributes;
for(const [j,p] of wall.panes.entries()){
  const start=(i+j)*4;
  assert(Math.abs(bay.getX(start)-(.25-(11+p.u)/52))<1e-6);
  assert(Math.abs(bay.getX(start+2)-(.25-(11+p.v)/52))<1e-6);
  assert(Math.abs(bay.getY(start)-(p.y-shell.base)/(shell.roof-shell.base))<1e-6);
  assert(Math.abs(bay.getY(start+2)-(p.Y-shell.base)/(shell.roof-shell.base))<1e-6);
}
console.log('PASS continuous screen coordinates on eight spans at both detail levels and cut Sphere panels');
