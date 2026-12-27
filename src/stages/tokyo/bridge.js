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
