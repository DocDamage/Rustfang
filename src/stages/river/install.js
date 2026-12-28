import {finish} from './grounds.js';
import {places,occupied} from './places.js';
import {site} from '../elm-city/region/kit.js';
import {removeShape} from '../../physics/colliders.js';
import {openGround} from '../world/plan.js';
import {concert} from './concert.js';
import {waterfront} from './waterfront.js';
import {casino} from './casino.js';

export function installVenues(p){
 p.trees=p.trees.filter(t=>{
  if(t.x>0||!occupied(t.x,t.z,8))return true;
  if(t.shape&&p.colliders.list[t.shape.index]===t.shape)removeShape(p.colliders,t.shape);
  return false;
 });
 p.riverVenues=[];
 for(const o of places){
  const b=site(p,o.x,o.z,o.yaw);
  b.a.destination=o;
  if(o.kind==='yard'||o.kind==='museum')waterfront(p,o,b);
  else if(o.kind==='sun'||o.kind==='fox')casino(p,o,b);
  else concert(p,o,b);
  finish(p,b);
  if(b.a.room)p.indoorRooms.push(b.a.room);
  p.riverVenues.push(b);
 }
 for(const b of p.riverVenues){
  const {name,D,yaw}=b.a.destination;
  const starts=[];
  // Fill the forecourt first, then the clear central aisle. Retest after all
  // neighboring halls, streamed parcels and roadside props have registered.
  for(const v of [D+10,D+20,D+30,D-7,D-17,0,-10,D+42,D+52,D+62]){
   for(const u of [0,-12,12,-24,24,-36,36]){
    const [x,z]=b.at(u,v);
    if(!openGround(p,x,z,2.8)||starts.some(([X,Z])=>Math.hypot(X-x,Z-z)<9))continue;
    // A fast ram can clear a wall before the contact flag is sampled.
    // Require a clear 16 m runout, turning along the frontage if necessary.
    const side=u>0?1:-1;
    const turn=[0,side*Math.PI/2,-side*Math.PI/2,Math.PI].find(angle=>{
     for(let d=2;d<=16;d+=2){
      if(!openGround(p,...b.at(u-d*Math.sin(angle),v-d*Math.cos(angle)),2.75))return false;
     }
     return true;
    });
    if(turn==null)continue;
    starts.push([x,z,yaw+Math.PI+turn]);
    if(starts.length===6)break;
   }
   if(starts.length===6)break;
  }
  if(starts.length!==6)throw Error('Blocked venue '+name);
  p.transit.starts.set(name,starts);
  p.districts.push({name,x:b.a.x,z:b.a.z});
  for(const u of [-4,4]){
   const pt=b.at(u,2);
   if(openGround(p,...pt,1.2))p.pickups.push(pt);
  }
 }
}
