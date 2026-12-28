import {addBlock} from '../../physics/colliders.js';

// Shibaura to Daiba, projected from the paired expressway centrelines.
// The suspended portion covers 114 + 570 + 114 m.
const x=1664,z=4272,dx=.9323,dz=.3617;
export const bridgePoint=(t,u,h)=>[x+t*dx+u*dz,h,z+t*dz-u*dx];
const along=([X,Z])=>(X-x)*dx+(Z-z)*dz;
const across=([X,Z])=>(X-x)*dz-(Z-z)*dx;
export function bridgeProfile(o,level){
  const a=along(o.a),b=along(o.b),t=(a+b)/2;
  if(Math.abs(t)>995||Math.abs(across(o.a))>350)return;
  const main=Math.abs(t)<400&&Math.abs(across(o.a))<26;
  const upper=o.type===1&&(o.y0+o.y1-level(...o.a)-level(...o.b))*.5>22.4;
  function grade(p,y){
    const s=Math.abs(along(p)),u=Math.abs(across(p));
    const fade=Math.min(1,(985-s)/586,(345-u)/319);
    if(fade<=0)return y;
    const target=(upper?61.5:53)+1.7*Math.max(0,1-(s/400)**2);
    return y+(target-y)*fade;
  }
  o.y0=grade(o.a,o.y0);o.y1=grade(o.b,o.y1);
  if(!main)return;
  o.suspended=true;o.station=t;
  if(upper){
    o.width=10.9;
    if(b>a)o.cable=[a,b];
  }
}
export function pylons(set,o){
  if(!o.cable)return;
  const [a,b]=o.cable;
  for(const t of [-285,285])if(a<=t&&t<b){
    o.pylon=t;
    const pier=(u,hx,hz,y0,y1)=>{
      const [x,,z]=bridgePoint(t,u,0);
      o.shapes.push(addBlock(set,{x,z,hx,hz,yaw:Math.atan2(dx,dz),y0,y1}));
    };
    for(const u of [-17,17])pier(u,2.35,3.65,-5,126);
    pier(0,20,5,-5,7);pier(0,18,3,41,47);pier(0,18,3,117,123);
  }
}

const pt=bridgePoint;
const cable=t=>Math.abs(t)<285?69+55*(t/285)**2:124-(Math.abs(t)-285)*.53;
export function suspension(q,o){
  const [a,b]=o.cable,steel=0xd1dce1;
  for(const s of [-1,1]){
    const u=s*14;
    q.beam(pt(a,u,cable(a)),pt(b,u,cable(b)),.61,steel);
    q.beam(pt(a,u,61),pt(b,u,61),.77,steel);
    q.beam(pt(a,u,53),pt(b,u,53),.83,0x8f9aa5);
    q.beam(pt(a,u,53),pt(b,u,61),.39,steel);
    q.beam(pt(a,u,61),pt(b,u,53),.39,steel);
    q.beam(pt(a,u,53),pt(a,u,61),.45,steel);
    q.beam(pt(a,u,61.9),pt(b,u,61.9),.16,0xffd095,1);
    for(const t of [a,(a+b)/2]){
      q.beam(pt(t,u,61),pt(t,u,cable(t)),.19,steel);
      q.beam(pt(t,u,cable(t)),pt(t+.44,u,cable(t)+.12),.31,0x94eaff,1);
    }
  }
  q.beam(pt(a,-14,52),pt(a,14,52),1.05,steel);
  if(!o.pylon)return;
  const t=o.pylon;
  for(const u of [-17,17]){
    q.beam(pt(t,u,-6),pt(t,u,126),4.55,steel);
    for(const j of [-1,1]){
      q.beam(pt(t+j*2.8,u,8),pt(t+j*2.8,u,123),.62,0x8ed4ff,1);
      q.beam(pt(t,u+j*1.7,125),pt(t,u+j*1.7,127),.52,0xff4232,1);
    }
    q.beam(pt(t,u,89),pt(t,u*.52,117),1.58,steel);
    q.beam(pt(t,u,22),pt(t,u*.45,44),1.65,steel);
  }
  for(const y of [2,44,120]){
    q.beam(pt(t,-20,y),pt(t,20,y),y===2?7:4.4,y===2?0x6d7280:steel);
    q.beam(pt(t,-18,y+3.5),pt(t,18,y+3.5),.58,0xefd1ae,1);
  }
}
