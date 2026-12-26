// Church tower centres and top elevations derive from CT lidar; silhouettes from HABS references.
// Tier widths are interpretations of photographs and measured elevations, not a modern tower survey.
import { addPrism } from '../../physics/colliders.js';
const RETURNS={
  1191443:{x:-1030,z:186,peak:44.76,width:8,style:'gothic'},
  1191362:{x:-930,z:6,peak:43.78,width:6.4,style:'united'},
  1216457:{x:-978,z:90,peak:48.73,width:7,style:'center'},
};
// Width at each tier's base/top, normalized height at tier end, sides and architectural use.
const TIERS={
  gothic:[[1,1,.24,4,'stone'],[.94,.94,.73,4,'gothic-belfry'],[.98,.98,.79,4,'stone'],
    [.76,.06,1,4,'spire']],
  center:[[1,1,.22,4,'brick'],[.85,.85,.25,4,'cornice'],[.66,.66,.40,4,'clock'],
    [.7,.7,.43,4,'cornice'],[.55,.55,.62,8,'belfry'],[.58,.58,.65,8,'cornice'],
    [.39,.39,.77,8,'belfry'],[.30,.015,1,8,'spire']],
  united:[[1,1,.29,4,'brick'],[1.06,1.06,.32,4,'cornice'],[.75,.75,.50,8,'belfry'],
    [.82,.82,.54,8,'cornice'],[.69,.69,.64,8,'clock'],[.7,.7,.67,8,'cornice'],
    [.57,.57,.83,8,'belfry'],[.62,.62,.86,8,'cornice'],[.53,.4,.91,8,'dome'],
    [.4,.08,.98,8,'dome'],[.04,.01,1,8,'spire']],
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
    const p=RETURNS[s.id];if(!p)continue;
    const group=910000+s.id,base=Math.min(s.roof,s.church?.eave??s.shapes[0].roofProfile?.eave??s.roof)-.3;
    const height=p.peak-base,angle=s.arch.angle;
    let low=base;
    for(const [w,W,t,n,kind] of TIERS[p.style]){
      const high=base+height*t;
      const bottom=ring(p.x,p.z,p.width*w,angle,n),top=ring(p.x,p.z,p.width*W,angle,n);
      const shape=addPrism(plan.colliders,[bottom],low,high,group);
      plan.structures.push({id:s.id+group+Math.round(t*100),group,base:low,roof:high,polygons:[[bottom]],
        shapes:[shape],arch:{family:p.style==='gothic'?'gothic':'federal',tags:{}},crown:{bottom,top,kind}});
      low=high;
    }
  }
}
