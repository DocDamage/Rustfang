// polygon-clipping 0.15.7. Preserve concave outlines, detached islands and courtyard holes.
import polygon from '../vendor/polygon-clipping/polygon.js';
import {addPrism,removeShape} from '../physics/colliders.js';
import {prismCovers} from '../physics/prisms.js';

export function cutPrism(o,s,set,owners,x,y,z,r,power,events){
  const bottom=Math.max(s.minY,y-r),top=Math.min(s.maxY,y+r);
  if(top<=bottom||!prismCovers(s,x,z,r))return false;
  const pieces=[],cuts=[];
  function keep(rings,lo,hi){
    if(hi-lo>.001)pieces.push({rings,lo,hi});
  }
  keep(s.rings,s.minY,bottom);keep(s.rings,top,s.maxY);
  // Compute every Boolean before replacing the source collider.
  const bands=Math.min(3,Math.ceil((top-bottom)/.8));
  for(let i=0;i<bands;i++){
    const lo=bottom+i*(top-bottom)/bands,hi=bottom+(i+1)*(top-bottom)/bands;
    const d=Math.sqrt(Math.max(0,r*r-((hi+lo)*.5-y)**2));
    if(!prismCovers(s,x,z,d)){keep(s.rings,lo,hi);continue;}
    const hole=[[[x-d,z-d],[x+d,z-d],[x+d,z+d],[x-d,z+d],[x-d,z-d]]];
    for(const rings of polygon.difference(s.rings,hole))keep(rings,lo,hi);
    cuts.push({x,z,yaw:0,hx:d,hz:d,y0:lo,y1:hi});
  }
  if(!cuts.length)return false;
  const next=pieces.map(({rings,lo,hi})=>{
    const q=addPrism(set,rings,lo,hi,s.group);
    if(s.roofProfile)q.roofProfile=s.roofProfile;
    owners.set(q,o);return q;
  });
  removeShape(set,s);owners.delete(s);
  for(const list of new Set([o.shapes,o.object.shapes,o.object.collision])){
    const i=list?.indexOf(s)??-1;if(i>=0)list.splice(i,1,...next);
  }
  (o.cuts??=[]).push(...cuts);
  events.emit('fracture',{x,y:(bottom+top)/2,z,hx:r,hz:r,hy:(top-bottom)/2,power,kind:o.kind});
  return true;
}
