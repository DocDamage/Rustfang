import {DX,DZ} from './westchester.js';
// Follow connected NYC motorway edges to the far side of the Exit 14 split.
// This is a view of the existing city grid, not an additional road surface.
export function bronxApproach(city,point){
 const seen=new Set(),path=[];
 for(let i=0;i<8;i++){
  const [x,z]=point;
  const r=city.roads.find(r=>r.kind==='motorway'&&!seen.has(r)&&
   Math.hypot(r.path[0][0]+DX-x,r.path[0][1]+DZ-z)<.35);
  if(!r)throw Error('Missing Bronx motorway at '+point);
  seen.add(r);
  path.push(...r.path.slice(1).map(([u,v])=>[u+DX,v+DZ]));
  point=path.at(-1);
 }
 return path;
}
