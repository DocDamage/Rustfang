import { addFairLibrary } from '../src/stages/elm-city/fair-library.js';
import { createColliders } from '../src/physics/colliders.js';
import { castSegment,coveredBetween,groundAt } from '../src/physics/queries.js';
import { createBody,moveBody } from '../src/physics/body.js';
import { decodeTerrain,terrainHeight } from '../src/stages/elm-city/load.js';
import { elevation } from '../src/render/world/stonework.js';
import { DRIVE } from '../src/config/drive.js';
import { ROBOT } from '../src/config/robot.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { buildingMesh } from '../src/render/world/architecture.js';
import { indexPhotoRoofs } from '../src/render/world/orthophoto.js';
import { fairFronts } from '../src/render/world/fair-fronts.js';
import { createMeshBuilder } from '../src/render/arena/mesh-builder.js';

const file=new URL('../assets/stages/elm-city/tile-6-3.json.gz',import.meta.url);
const tile=JSON.parse(gunzipSync(readFileSync(file)));
const record=tile.buildings.find(row=>row[0]===1160186);
const [id,base,roof,,polygons]=record;
const s={id,base,roof,polygons,shapes:[{}]};
const area={key:'t6,3',photo:true};
indexPhotoRoofs([area],[s]);
assert.deepEqual(area.roofs,[],'orthophoto overlaid custom roof');
assert.equal(fairFronts(null,{id:1160187}),false);

let low=0;
for(const detail of [false,true]){
  const q=createMeshBuilder();
  assert.equal(fairFronts(q,s,detail),true);
  const geo=q.build(),p=geo.attributes.position;
  const integrated=buildingMesh([s],detail);
  assert.deepEqual(integrated.attributes.position.array,p.array,'regular facade overlapped custom library');
  integrated.dispose();
  for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite));
  for(const [x,z] of polygons[0][0]){
    let found=false;
    for(let i=0;i<p.count;i++){
      if(Math.hypot(p.getX(i)-x,p.getZ(i)-z,p.getY(i)-roof)<.001)found=true;
    }
    assert.ok(found,'missing roof corner');
  }
  if(detail)assert.ok(p.count>low);
  else low=p.count;
  console.log('Fair Haven Branch, detail',detail,p.count/4,'quads');
  geo.dispose();
}

const grid=decodeTerrain(tile.terrain);
const land={heightAt:(x,z)=>terrainHeight(grid,x,z)};
const plan={colliders:createColliders(4000,land),structures:[{id:0}]};
const outline=structuredClone(polygons);
assert.equal(addFairLibrary(plan,[0]),false);
assert.equal(addFairLibrary(plan,record),true);
const library=plan.structures[1];
assert.equal(plan.structures.length,2);
assert.deepEqual(library.polygons,outline);
assert.equal(library.group,100001);
assert.ok(library.shapes.every(shape=>shape.group===library.group));
const east=elevation(null,outline[0][0][2],outline[0][0][3]);
const [x,,z]=east.at(0,base,0);
const [tx,,tz]=east.at(0,base,-1),dx=tx-x,dz=tz-z;
const cast=(u,h)=>castSegment(plan.colliders,...east.at(u,h,3),...east.at(u,h,-3));
const close=(a,b)=>assert.ok(Math.abs(a-b)<.002,a+' versus '+b);
close(cast(0,base+1.25)*6,5.08);
close(cast(0,base+3)*6,3);
close(cast(1.34,base+1.25)*6,2.78);
close(groundAt(plan.colliders,tx,tz,roof+1,0,.05,{}).y,roof);
close(groundAt(plan.colliders,tx,tz,base+.3,0,.05,{}).y,base+.25);
assert.equal(coveredBetween(plan.colliders,tx,tz,.01,base+.25,base+.25+DRIVE.height),false);
assert.equal(coveredBetween(plan.colliders,tx,tz,.01,base+.25,base+.25+ROBOT.height),true);

// Drive straight in from the parking lot. A vehicle can nose under the soffit, a robot is too tall.
for(const [config,stop] of [[DRIVE,2.08],[ROBOT,0]]){
  const body=createBody(x-dx*5,base+.25,z-dz*5);
  const axle=config.axle??0;
  Object.assign(body,{height:config.height,radius:config.radius,step:config.step,axle,yaw:Math.atan2(dx,dz),
    vx:dx*9,vz:dz*9,grounded:true});
  moveBody(plan.colliders,body,1);
  assert.equal(body.wall.hit,true);
  close((body.x-x)*dx+(body.z-z)*dz+axle+body.radius,stop);
  assert.equal(body.wall.shape.group,library.group);
  body.vx=-dx*9;body.vz=-dz*9;
  moveBody(plan.colliders,body,.5);
  assert.equal(body.wall.hit,false);
  assert.ok((body.x-x)*dx+(body.z-z)*dz<-4);
}
console.log('Fair Haven library canopy clearance, landing, posts, upper roof, car and robot collision passed');
