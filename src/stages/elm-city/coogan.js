import { addFootprint } from '../world/plan.js';
import { makeRoof } from '../../physics/roof-profile.js';

// Two intersecting pitched roofs. Keep the original exterior outline, allowing the hall and
// the taller entrance to overlap in the middle so riders land on the higher of the two roofs.
export function addCoogan(plan,record){
  const [id,base,,samples,polygons]=record;
  if(id!==1187891)return false;
  const peak=11; // central ridge from west/terrain.json.gz architecture row 1187891
  const r=polygons[0][0],hall=r.filter((_,i)=>![7,8,19,20].includes(i));
  const entrance=[7,8,9,18,19,20,21,6,7].map(i=>r[i]);
  const axis=Math.atan2(r[7][1]-r[8][1],r[7][0]-r[8][0]);
  addFootprint(plan,[id,base,peak,samples,[[hall],[entrance]]]);
  const s=plan.structures.at(-1),[wing,frame]=s.shapes;
  s.coogan=r;
  wing.maxY=base+5.1;
  wing.roofProfile=makeRoof(wing.rings,base+2.92,wing.maxY,axis);
  frame.maxY=peak;
  frame.roofProfile=makeRoof(frame.rings,base+.15,peak,axis-Math.PI/2);
  return true;
}
