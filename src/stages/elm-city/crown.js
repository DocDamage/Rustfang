// CT lidar anchors Center and Trinity. United Church uses the HABS CT-3-1 vertical dimensions.
// Tier widths are interpretations of photographs and measured elevations, not a modern tower survey.
import { addPrism } from '../../physics/colliders.js';
const RETURNS={
  1191443:{x:-1030,z:186,peak:44.76,width:8,style:'gothic'},
  1191362:{width:6.4,style:'united'},
  1216457:{x:-978,z:90,peak:48.73,width:7,style:'center'},
};
// Width at each tier's base/top, normalized height at tier end, sides and architectural use.
const TIERS={
  gothic:[[1,1,.385,4,'shaft'],[1,1,.775,4,'louver'],[1,1,.885,4,'arcade'],[1,1,1,4,'finials']],
  center:[[1,1,.22,4,'brick'],[.85,.85,.25,4,'cornice'],[.66,.66,.40,4,'clock'],
    [.7,.7,.43,4,'cornice'],[.55,.55,.62,8,'belfry'],[.58,.58,.65,8,'cornice'],
    [.39,.39,.77,8,'belfry'],[.30,.015,1,8,'spire']],
  // HABS sheet 1. Eave to vane is 98 ft 9 in. Tiers terminate at the measured cornice heights.
  united:[[1,1,368/1185,4,'brick'],[1.12,1.12,388/1185,4,'cornice'],
    [.87,.87,599/1185,4,'belfry'],[.94,.94,618/1185,4,'cornice'],
    [.73,.73,709/1185,8,'clock'],[.79,.79,724/1185,8,'cornice'],
    [.58,.58,902/1185,8,'lantern'],[.69,.69,922/1185,8,'cornice'],
    [.48,.46,.85,16,'dome'],[.46,.34,.875,16,'dome'],[.34,.15,.894,16,'dome'],
    [.13,.07,.925,8,'spire'],[.027,.014,1,8,'spire']],
};
function ring(x,z,w,angle,n){
  const radius=w/(2*Math.cos(Math.PI/n));
  const pts=Array.from({length:n},(_,i)=>{
    const t=angle+Math.PI/n+2*Math.PI*i/n;
    return [x+radius*Math.cos(t),z+radius*Math.sin(t)];
  });
  return [...pts,pts[0]];
}
export function addChurchCrowns(plan){
  for(const s of [...plan.structures]){
    let p=RETURNS[s.id];if(!p)continue;
    if(p.style==='united'){
      const [x,z]=s.church.tower;
      p={...p,x,z,peak:s.base+(140*12+2)*.0254};
    }
    const group=910000+s.id;
    const base=s.church?.eave??Math.min(s.roof,s.shapes[0].roofProfile?.eave??s.roof)-.3;
    const height=p.peak-base,angle=s.church?.frame.angle??s.arch.angle;
    let low=base;
    for(const [w,W,t,n,kind] of TIERS[p.style]){
      const high=base+height*t;
      const bottom=ring(p.x,p.z,p.width*w,angle,n),top=ring(p.x,p.z,p.width*W,angle,n);
      const shapes=kind==='finials'?bottom.slice(0,-1).map(([x,z])=>{
        const q=ring(x*.88+p.x*.12,z*.88+p.z*.12,.75,angle,4);
        return addPrism(plan.colliders,[q],low,high,group);
      }):[addPrism(plan.colliders,[bottom],low,high,group)];
      plan.structures.push({id:s.id+group+Math.round(t*100),group,base:low,roof:high,polygons:[[bottom]],
        shapes,arch:{family:p.style==='gothic'?'gothic':'federal',tags:{}},
        crown:{bottom,top,kind,style:p.style}});
      low=high;
    }
  }
}
