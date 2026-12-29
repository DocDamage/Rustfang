// Check the rendered Grand Avenue crossing against its drive surface and traffic barriers.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { createColliders } from '../src/physics/colliders.js';
import { castSegment } from '../src/physics/queries.js';
import { bridgePoint, bridgeStructures } from '../src/stages/elm-city/bridge-structures.js';
import { bridgeAt, prepareBridges } from '../src/stages/elm-city/bridges.js';
import { bridgeMesh } from '../src/render/world/bridge-works.js';

const file=new URL('../assets/stages/elm-city/bridge-profiles.json',import.meta.url);
const bridges=prepareBridges(JSON.parse(readFileSync(file,'utf8')));
// Level ground well below the decks: only the bridges are under test.
const flat=()=>-6,land={heightAt:flat,visualHeightAt:flat,sourceHeight:flat};
const colliders=createColliders(undefined,land),plan={geo:{bridges},colliders};
bridgeStructures(plan);
const grand=plan.bridgeWorks.find(w=>w.b.name==='Grand Avenue Bridge');
assert.equal(plan.bridgeWorks.find(w=>w.b.name==='Tomlinson Bridge').towers.length,2);
const {b}=grand,geo=bridgeMesh(grand),mesh=new Mesh(geo,new MeshBasicMaterial({side:DoubleSide}));
for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite));
assert.ok(Math.abs(b.length-135.018)<.01);
const ray=new Raycaster(),down=new Vector3(0,-1,0);
let count=0;
for(let s=.5;s<b.length;s+=2){
  const [x,,z]=bridgePoint(b,s,0,0),y=bridgeAt(bridges,x,z).height;
  const p=(t,h)=>bridgePoint(b,s,t,y+h);
  assert.equal(castSegment(colliders,...p(-5.16,.5),...p(5.16,.5)),1,'wheel guards intrude into traffic');
  for(const side of [-1,1]){
    const impact=castSegment(colliders,...p(0,.5),...p(6*side,.5));
    assert.ok(Math.abs(impact*6-5.1816)<.01,'traffic barrier must track 34-foot carriageway');
    ray.set(new Vector3(...p(2*side,1)),down);
    const floor=ray.intersectObject(mesh,false)[0];
    assert.ok(floor&&Math.abs(floor.point.y-y)<.16,'road mesh must meet drive surface');
    ++count;
  }
}
const [x,,z]=bridgePoint(b,b.length/2,0,0),y=bridgeAt(bridges,x,z).height;
assert.ok(Math.abs(y-5.455)<.01,'midpoint should interpolate the rest piers below the truss');
assert.equal(castSegment(colliders,x,y,z,x,y+5,z),1,'operator platform must clear the road');
assert.ok(castSegment(colliders,x,y,z,x,24,z)<1,'control house missing');
console.log('Grand Avenue Bridge passed',count,'lane samples,',geo.index.count/3,'triangles');
