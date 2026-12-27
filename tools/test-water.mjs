import assert from 'node:assert/strict';
import { sampleWaves, MAX_RINGS, LIFETIME } from '../src/physics/waves.js';
import { tickWater } from '../src/city/water.js';
import { createBody } from '../src/physics/body.js';

const h = .0001;
const wave = sampleWaves(13, 17, 29);
for (const [x,z,t,value] of [[h,0,0,wave.dx],[0,h,0,wave.dz],[0,0,h,wave.velocity]]) {
  const diff = sampleWaves(13+x,17+z,29+t).height - sampleWaves(13-x,17-z,29-t).height;
  assert.ok(Math.abs(diff/(2*h)-value) < 1e-6);
}

for (const form of ['car','robot']) {
  let hits = 0;
  const b = Object.assign(createBody(0,0,0), {afloat:true, landSpeed:22, vx:32});
  const f = {body:b,form,alive:true,slide:{on:false},arms:{burn:2}};
  const world = {time:0, fighters:[f], colliders:{land:{heightAt:()=>-10,waterAt:()=>0}},
    events:{emit(name){ if(name==='splash') hits++; }}};
  const dt = 1/60;
  tickWater(world,dt);
  assert.ok(b.heave < 0 && b.vx < 32);
  for(let i=0;i<600;i++){
    world.time += dt;
    b.x += b.vx * dt;
    tickWater(world,dt);
    assert.ok(Math.abs(b.heave) <= .38 && world.rings.length <= MAX_RINGS);
    if(i===60) assert.ok(world.rings.length>2);
  }
  assert.equal(hits,1);
  assert.ok(Math.abs(b.heave - sampleWaves(b.x,b.z,world.time).height)<.08);
  b.afloat = false;
  world.time += LIFETIME + dt;
  tickWater(world,dt);
  assert.equal(world.rings.length,0);
  assert.equal(b.heave,0);
  assert.equal(f.swims,false);
}
console.log('Wave gradients, impact, drag, flotation, wake lifetime and exit passed.');
