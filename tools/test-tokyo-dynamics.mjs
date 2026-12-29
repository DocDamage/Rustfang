import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createWorld,stepWorld,addFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import {tokyoWorld} from '../src/stages/tokyo/world.js';
import {covers} from '../src/physics/colliders.js';
import {materials} from '../src/stages/tokyo/materials.js';
import {dynamics} from '../src/stages/tokyo/dynamics.js';
import {createColliders} from '../src/physics/colliders.js';
global.fetch=async url=>new Response(readFileSync(url));
const start=async name=>{
  const p=await tokyoWorld('Tokyo • '+name).prepare(),w=createWorld(34,p),f=addFighter(w,
    'hellblock'),cmd=createCommand();
  return {p,w,f,field:p.tokyo.debris,advance(n){for(let i=0;i<n;i++)stepWorld(w,[cmd]);}};
};
{
  // A controlled drop checks that rendering is never needed for collision.
  const p={colliders:createColliders(40,{tubeAt:()=>null,heightAt:()=>0}),tokyo:{cells:new Map([['0,0',{}]])}};
  const d=dynamics(p),f={body:{x:12,y:0,z:12,vx:0,vy:0,vz:0}};
  const tick=n=>{for(let i=0;i<n;i++)d.tick({fighters:[f]},1/60);};
  d.block(12,5,12,.45,.45,.45,materials.wood,0,0);
  d.block(12,7,12,.5,.5,.5,materials.steel,0,0);
  tick(22);
  const body=d.pieces[0].body;
  assert(body.position.y<4.5&&body.velocity.y<0&&Math.abs(body.quaternion.w)<1);
  tick(62);
  assert(d.stats.fighters>0&&f.body.vy<0);
  const mass=()=>d.pieces.reduce((a,q)=>a+q.body.mass,0),before=mass();
  const {x,y,z}=body.position;
  d.blast(x,y,z,1,16);
  assert(d.stats.secondary>0&&Math.abs(before-mass())<1e-5);
  tick(140);
  assert(d.stats.contacts>0&&d.pieces.every(q=>q.body.position.y>-.25));
  p.tokyo.cells.clear();tick(2);assert(!d.pieces.length);
  console.log('PASS gravity, spin, fighter impulse, secondary split, conserved mass, ground and eviction');
}
{
  const {p,w,field,advance}=await start('Shinjuku Suites'),floor=p.suites.storeys.levels[6];
  const a=floor.walls[0].shapes[0];
  const strike=()=>w.ruin.hurt(a.cx,floor.y+1.42,a.cz,1.38,29);
  const old=w.bout;
  w.bout={mode:{rules:{destructible:false}}};strike();w.bout=old;
  assert(!field.pieces.length&&!floor.walls[0].cut);
  strike();advance(60);
  assert(field.pieces.length&&field.stats.contacts&&field.stats.pairs);
  const {lift}=p.suites.storeys;
  w.ruin.hurt(lift.x,floor.y-.08,lift.z,.1,500);
  assert(floor.slab.ruin.down&&field.pieces.length>25);
  advance(65);
  assert(field.pieces.every(q=>Number.isFinite(q.body.position.length())));
  console.log('PASS destruction switch, glass contacts and physical collapse',field.stats);
}
{
  const {p,w}=await start('Tokyo Tower');
  const t=w.ruin.owners.find(a=>a.object.tower).object;
  const s=t.shapes.find(s=>s.member?.primary&&s.minY>t.base+18);
  w.ruin.hurt(s.cx,(s.minY+s.maxY)/2,s.cz,.64,16);
  assert(t.ruin.strikes?.length&&!t.ruin.down&&!w.ruin.byShape.has(s));
  const count=t.shapes.length;
  await p.tokyo.prime([{x:2000,z:6000}]);await p.tokyo.prime([p.spawn]);
  const restored=w.ruin.owners.find(a=>a.object.tower).object;
  assert.equal(restored.shapes.length,count);
  assert(restored.shapes.every(s=>w.ruin.byShape.get(s)===restored.ruin));
  console.log('PASS steel truss damage and streaming');
}
{
  const {p,w}=await start('Ginza G09'),{x,y,z}=p.spawn;
  const t=p.colliders.land.tubeAt(x,z,y),s=t.profile;
  const h=t.at(s.cx,s.cz);
  w.ruin.hurt(s.cx,h,s.cz,.73,13);
  assert(!t.ruin.down&&t.at(s.cx,s.cz)<h-.9&&!w.ruin.byShape.has(s));
  const roof=t.shapes.find(q=>q.minY>h+4);
  w.ruin.hurt(roof.cx,roof.minY+.1,roof.cz,.8,12);
  assert(!w.ruin.byShape.has(roof)&&t.ruin.strikes.length===2);
  console.log('PASS independent tunnel bed and ceiling cuts');
}
{
  const {p,w}=await start('Ginza');
  const host=w.ruin.owners.map(a=>a.object).find(o=>o.survey?.tenants?.some(t=>t[3]==='fashion'&&!t[2])&&
    p.tokyo.activate(o)&&o.storeys.levels[o.storeys.basement].items.some(i=>i.model==='apparel'));
  const obj=host.storeys.levels[host.storeys.basement].items.find(i=>i.model==='apparel'),s=obj.shapes[0];
  const y=s.minY+1;
  w.ruin.hurt(s.cx,y,s.cz,.38,7);
  assert(obj.ruin.strikes?.length&&!obj.ruin.down&&obj.shapes.length>1);
  assert(!obj.shapes.some(q=>q.minY<y&&q.maxY>y&&covers(q,s.cx,s.cz,0)));
  console.log('PASS mapped ground-floor tenant and volumetric rack cut');
}
