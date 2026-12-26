// Local u follows the measured frontage A→B. Positive v points toward the rear on both sides of town.
import { addBlock } from '../../../physics/colliders.js';
import { pepe } from './pepe.js';
import { spot } from './spot.js';
import { toads } from './toads.js';
import { yorkside } from './yorkside.js';
import { zeneli } from './zeneli.js';
import { sally } from './sally.js';

// Occupied portions of the assessor outlines. Photos constrain the arrangement inside each shell.
// L, R, D, clear height, public door centre, floor grade, walls, ceiling, floor, lamp centres.
const layout={
  pepe:[pepe,-6.46,6.46,16.2,3.3,1.99,5.64,0xd9c499,0x213b30,0x99572f,
    [[4,4],[4,7.6],[-3.8,5.8],[3,13.6],[-3.8,11.4]]],
  spot:[spot,-6.32,6.32,16.7,3.05,.2,5.32,0xd5cdbe,0xe4decc,0xa56b43,[[0,4],[-4,8],[3,9],[.5,13.4]]],
  sally:[sally,-1.58,5.53,9.24,2.8,1.96,5.5,0xa3653c,0xcbbda5,0x9b5b3b,[[2,2.21],[2,5.76],[2.4,8.3]]],
  zeneli:[zeneli,-6.45,6.45,10.52,3.22,1.63,5.74,0xb69170,0x262125,0xa97050,
    [[1.63,2.3],[1.63,6.71],[-3.5,4.5],[1.31,8.03]]],
  toads:[toads,-11,11,28,5.6,0,14.22,0x28242a,0x1e202b,0xba8551,[[0,15],[4,22],[-4,22],[-7,7],[7,7]]],
  yorkside:[yorkside,-4.85,4.85,21,3.2,2.67,14.03,0xecd7aa,0xeee1c3,0xb78867,[[0,4],[0,10],[0,17.6]]],
};

function install(plan,s,id){
  const [furnish,L,R,D,H,door,y,wall,lid,tile,lights]=layout[id];
  const {A,B}=s.wooster??s.york,sign=s.wooster?1:-1;
  const length=Math.hypot(B[0]-A[0],B[1]-A[1]),x=(A[0]+B[0])/2,z=(A[1]+B[1])/2;
  const c=(B[0]-A[0])/length,t=(B[1]-A[1])/length,yaw=-Math.atan2(t,c);
  const point=(u,h,v)=>[x+c*u-sign*t*v,y+h,z+t*u+sign*c*v];
  const local=(a,b)=>[c*(a-x)+t*(b-z),sign*(c*(b-z)-t*(a-x))];
  const throat=1.425,clear=id==='sally'?2.16:id==='spot'?2.39:id==='pepe'?2.31:2.34;
  const r={id,x,z,y,yaw,point,local,c,t,L,R,H,D,door,throat,clear,signum:sign,wall,lid,tile,lights,furnish};
  s.venue=r;
  function solid(u,v,w,d,b,h,angle=0){
    const [x,,z]=point(u,0,v);
    addBlock(plan.colliders,{x,z,hx:w/2,hz:d/2,y0:y+b,y1:y+h,yaw:yaw-sign*angle,group:s.group});
  }
  // Retain the exact upper volume for roof hits. Keep street-level collision on every outside
  // edge of the original parcel, splitting at the one opening even for irregular shared records.
  for(const shape of s.shapes){
    shape.minY=y+H;
    for(const ring of shape.rings)for(let i=1;i<ring.length;i++){
      const [a,b]=ring[i-1],[e,f]=ring[i],dx=e-a,dz=f-b,len=Math.hypot(dx,dz);
      if(len<.002)continue;
      const [u,v]=local(a,b),[U,V]=local(e,f);
      const add=(lo,hi)=>{
        if(hi-lo<.001)return;
        addBlock(plan.colliders,{x:a+dx*(lo+hi)/2,z:b+dz*(lo+hi)/2,hx:len*(hi-lo)/2,hz:.055,
          y0:y-1.75,y1:y+H,yaw:-Math.atan2(dz,dx),group:s.group});
      };
      if(Math.max(Math.abs(v),Math.abs(V))<.51&&Math.abs(U-u)>.001){
        const low=(door-throat-u)/(U-u),high=(door+throat-u)/(U-u);
        add(0,Math.min(1,Math.min(low,high)));add(Math.max(0,Math.max(low,high)),1);
      }else if(Math.max(v,V)>.5||Math.abs((u+U)/2-door)>throat)add(0,1);
    }
  }
  solid((L+R)/2,D*.5,R-L,D,-.51,0);
  for(const a of [L,R])solid(a,D/2,.1,D,0,H);
  solid((L+R)/2,D,R-L,.12,0,H);
  solid(door,0,throat*2,.32,clear,H);
  if(id==='toads')solid(L+.69,(D+12.19)/2,1.38,D-12.19,0,H);
  if(id==='spot')for(const a of [-1,1])solid(door+a*1.51,-1.22,.106,2.44,0,clear);
  const noop=()=>{};
  furnish({...r,solid,box:(u,v,w,d,b,h,color,hit,rot)=>{if(hit)solid(u,v,w,d,b,h,rot);},quad:noop,sign:noop,post:noop});
  const [cx,,cz]=point((L+R)/2,0,D/2);
  r.light={x0:cx-(R-L)/2-.07,x1:cx+(R-L)/2+.07,z0:cz-D/2-.07,z1:cz+D/2+.07,y0:y-.2,y1:y+H+.22,yaw};
  return r;
}
export function mapVenues(plan){
  const rooms=[];
  for(const s of plan.structures){
    const id=s.wooster?.shop??s.york?.kind;
    if(layout[id])rooms.push(install(plan,s,id));
  }
  plan.venues=rooms;
  plan.colliders.venues=rooms;
  const land=plan.colliders.land,{visualHeightAt:visual}=land;
  land.visualHeightAt=(x,z)=>{
    for(const r of rooms)if(Math.abs(x-r.x)<35&&Math.abs(z-r.z)<35){
      const [u,v]=r.local(x,z);
      if(u>r.L-1.2&&u<r.R+1.2&&v>0&&v<r.D+2)return Math.min(r.y-.19,visual(x,z));
    }
    return visual(x,z);
  };
}
