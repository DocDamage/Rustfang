// Church tower centres/upper elevations are the highest returns sampled inside the CT footprints.
// Tier widths and shape are historic-style reconstructions, not measured engineering details.
import { addPrism } from '../../physics/colliders.js';
const RETURNS={
  1191443:{x:-1030,z:186,peak:44.76,width:8,style:'gothic'},
  1191362:{x:-930,z:6,peak:43.78,width:6.4,style:'federal'},
  1216457:{x:-978,z:90,peak:48.73,width:7,style:'federal'},
};
function ring(x,z,w,angle){
  const c=Math.cos(angle),s=Math.sin(angle),r=w/2;
  const pts=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c]);
  return [...pts,pts[0]];
}
export function addChurchCrowns(plan){
  for(const s of [...plan.structures]){
    const p=RETURNS[s.id];if(!p)continue;
    // Sink the lower tower into the roof envelope, rather than float on its highest point.
    const group=910000+s.id,base=Math.min(s.roof,s.church?.eave??s.shapes[0].roofProfile?.eave??s.roof)-.3;
    const height=p.peak-base,angle=s.arch.angle;
    const tiers=p.style==='gothic'?[[1,.8],[.93,1]]:[[1,.28],[.78,.47],[.59,.61],[.4,.73],[.04,1]];
    let low=base,old=p.width;
    for(const [w,t] of tiers){
      const high=base+height*t,width=p.width*w;
      const bottom=ring(p.x,p.z,old,angle),top=ring(p.x,p.z,width,angle);
      const shape=addPrism(plan.colliders,[bottom],low,high,group);
      plan.structures.push({id:s.id+group+Math.round(t*100),group,base:low,roof:high,polygons:[[bottom]],shapes:[shape],
        arch:{family:p.style,tags:{}},crown:{bottom,top,style:p.style,spire:p.style==='federal'&&t>.73}});
      low=high;old=width;
    }
  }
}
