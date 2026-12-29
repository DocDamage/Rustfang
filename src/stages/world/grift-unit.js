import {site} from '../elm-city/region/kit.js';

export const gold=0xffbc26,red=0xd42043,milk=0xfff2cb,ink=0x252041,cyan=0x16bac4,pink=0xff5385,
  blue=0x3250b7,leaf=0x27885f,wood=0x9e4e31,sky=0x90efff,tau=Math.PI*2;
export const candy=[red,cyan,gold,pink,blue];
// All trim, signage and moving parts belong to the same damage owner as their support.
export function unit(p,x,z,key,yaw=0){
  const b=site(p,x,z,yaw,0),a=b.a;
  a.asset=key;a.art=[];
  const pt=([u,y,v])=>{const [X,Z]=b.at(u,v);return [X,y,Z];};
  b.hit=(u,v,w,d,h,l)=>{b.box(u,v,w,d,h,l,0);a.boxes.pop();};
  b.pipe=(A,B,r,c,n=7,end=r)=>a.art.push(['pipe',pt(A),pt(B),r,c,n,end]);
  b.ball=(u,h,v,r,c,ry=r,rz=r)=>a.art.push(['ball',pt([u,h,v]),r,ry,rz,c]);
  b.banner=(text,h,v,w,d,col=ink)=>{
    b.box(0,v,w+.4,.45,h-d/2-.2,d+.4,gold);
    a.board={text,at:pt([0,h,v+.26]),w,d,col};
  };
  return b;
}
