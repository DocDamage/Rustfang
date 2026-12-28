import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createWorld,addFighter,stepWorld} from '../src/core/sim.js';
import {createCommand,ACT} from '../src/core/input/actions.js';
import {tokyoWorld} from '../src/stages/tokyo/world.js';
import {covers} from '../src/physics/colliders.js';
import {area,sections,puncture,split} from '../src/stages/tokyo/section.js';
import {materials} from '../src/stages/tokyo/materials.js';
global.fetch=async url=>new Response(readFileSync(url));

const sum=faces=>faces.reduce((a,f)=>a+area(f),0);
assert.deepEqual(split([[0,0],[2,0],[2,2],[0,2]],([x,y])=>x-y).map(area),[2,2]);
const lot=sections([[[0,0],[20,0],[20,15],[0,15],[0,0]],[[2,2],[2,4],[4,4],[4,2],[2,2]]]);
assert.equal(sum(lot),296);
const result=[];
for(const material of Object.values(materials)){
  let faces=lot;
  for(let j=0;j<25;j++){
    const {holes,pieces}=puncture(faces,{u:3+j*.52,v:7+Math.sin(j),r:1.15,seed:j*.11},material);
    assert(Math.abs(sum(pieces)+sum(holes)-sum(faces))<.00001);
    faces=pieces;
  }
  result.push(sum(faces));
}
assert.equal(new Set(result).size,5);
console.log('PASS repeated, overlapping impacts and retained area in all five materials');
const start=async name=>{
  const p=await tokyoWorld('Tokyo • '+name).prepare(),w=createWorld(47,p),f=addFighter(w,'hellblock');
  return {p,w,f};
};
{
  const {p,w}=await start('Shinjuku Suites'),host=p.suites;
  assert.equal(host.survey.levels,11);assert.equal(host.storeys.levels.length,12);
  const {levels,lift}=host.storeys;
  assert(levels[6].items.some(o=>o.model==='yarn')&&levels[8].items.some(o=>o.model==='sewing'));
  const floor=levels[6],wall=floor.walls[0],s=wall.shapes[0],h=floor.y+1.78;
  const strike=u=>w.ruin.hurt(s.cx+u*s.sin,h,s.cz+u*s.cos,.68,17);
  const blocked=u=>wall.shapes.some(a=>a.minY<h&&a.maxY>h&&covers(a,s.cx+u*s.sin,s.cz+u*s.cos,0));
  for(const u of [-6,-3,0,.39,4,7]){
    strike(u);
    assert(!wall.ruin.down&&!blocked(u));
    assert(wall.shapes.every(shape=>w.ruin.byShape.get(shape)===wall.ruin));
  }
  assert(blocked(2));
  assert.equal(wall.ruin.breakSpec.length,6);
  assert(wall.ruin.breakSpec.some(b=>b.material==='glass'));
  assert(wall.ruin.breakSpec.some(b=>b.material!=='glass'));
  const ratio=wall.cut.ratio;
  const y=floor.y-.04;
  w.ruin.hurt(lift.x,y,lift.z,.82,19);
  assert(floor.slab.cut&&!floor.slab.shapes.some(a=>covers(a,lift.x,lift.z,0)));
  w.ruin.hurt(lift.x,host.roof-.04,lift.z,.72,20);
  assert(host.cut&&!host.shapes.some(a=>covers(a,lift.x,lift.z,0)));
  await p.tokyo.prime([{x:2000,z:6000}]);await p.tokyo.prime([p.spawn]);
  const restored=p.suites.storeys.levels[6];
  assert.equal(restored.walls[0].cut.ratio,ratio);
  assert(restored.slab.cut&&p.suites.cut);
  for(const w0 of restored.walls){
    if(restored.slab.ruin.down)break;
    const a=w0.cut?.s??w0.shapes[0];
    w.ruin.hurt(a.cx,h,a.cz,.2,900);
  }
  assert(restored.slab.ruin.down&&!p.suites.storeys.levels[5].slab.ruin.down);
  assert(!p.suites.cut&&p.suites.roof===restored.y);
  console.log('PASS six wall cuts, slab and roof penetration, streaming and support failure');
}
for(const [name,heights] of [['Tokyo Tower',[145,150,250]],['Skytree',[340,345,350,445,450]]]){
  const {p,w,f}=await start(name),t=w.ruin.owners.find(a=>a.object.tower).object;
  Object.assign(f.body,{x:t.x+23,z:t.z,y:t.base});
  for(const n of heights){
    const cmd=createCommand();
    for(let i=0;i<7;i++){
      cmd.pressed=i?0:ACT.horn;stepWorld(w,[cmd]);
    }
    assert(Math.abs(f.body.y-t.base-n)<.08,name+' '+n+' at '+(f.body.y-t.base));
  }
  console.log('PASS',name,heights);
}
for(const name of ['Ginza G09','Rainbow Bridge']){
  const {p,w}=await start(name);
  const target=name==='Ginza G09'?p.colliders.land.tubeAt(p.spawn.x,p.spawn.z,p.spawn.y).panels[0]:
    w.ruin.owners.find(a=>a.object.cable&&!a.object.pylon).object;
  const s=target.shapes[0];
  for(const u of [-.43,.43]){
    const x=s.cx+u*s.hz*s.sin,z=s.cz+u*s.hz*s.cos;
    w.ruin.hurt(x,target.tubeFace?s.minY+2:s.maxY,z,.52,16);
  }
  assert.equal(target.ruin.breakSpec.length,2);
  console.log('PASS',name,'two cuts');
}
