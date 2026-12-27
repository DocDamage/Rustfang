import {interiors} from './grift-rooms.js';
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
export function canopy(b,h,r,rise,c=red,n=24){
  for(let i=0;i<n;i++){
    const f=(j,k,y)=>{const [x,z]=b.at(k*r*Math.cos(j*tau/n),k*r*Math.sin(j*tau/n));return [x,h+y*rise,z];};
    for(const [d,y,e,v] of [[1,0,1,-.09],[1,0,.48,.27],[.48,.27,.15,.74],[.15,.74,.035,1]])
      b.a.art.push(['panel',[f(i,d,y),f(i+1,d,y),f(i+1,e,v),f(i,e,v)],i%2?milk:c]);
    const t=(i+.5)*tau/n;
    b.ball(r*Math.cos(t),h-rise*.09,r*Math.sin(t),Math.min(.45,r*.07),gold);
  }
  b.pipe([0,h,0],[0,h+rise+2,0],.18,gold);
  b.paint(1.4,0,2.8,.12,h+rise+.65,1.25,c);
}
export function booth(p,x,z,i,yaw=0){
  const b=unit(p,x,z,'concession',yaw),c=candy[i%5];
  b.box(0,0,6,4,0,1.3,c);
  for(const u of [-2.8,2.8])for(const v of [-1.8,1.8])b.box(u,v,.23,.23,1.3,2.7,gold);
  b.paint(0,0,6.6,4.5,1.27,.18,milk);
  for(let j=-4;j<=4;j++){
    b.paint(j*.75,0,.76,5,3.8,.32,j%2?c:milk);
    b.paint(j*.75,2.42,.76,.16,3.4,.46,j%2?c:milk);
    for(let k=0;k<=i%3;k++)b.ball(j*.6,1.7+.52*k,-.8,.32,candy[(j+5+k)%5]);
  }
  b.banner(['WIN BIG','PAY AGAIN','FUN TAX','AIR $9','EXIT FEE','CLOWN DOGS'][i%6],4.65,2,5,1.25,c);
}
export function lodge(p,x,z,i,yaw=0,levels=2,title=''){
  const b=unit(p,x,z,'facade',yaw),h=4*levels+1,c=candy[i%5];
  interiors(p,b,levels,c,title);
  for(const side of [-1,1]){
    for(let r=0;r<levels;r++){
      if(r||side<0)b.paint(0,side*8.62,23.6,.56,r*4,.42,milk);
      for(let j=-2;j<=2;j++){
        if(!r&&side===1&&Math.abs(j)<2)continue;
        b.paint(j*4,side*8.56,3,.15,r*4+.6,2.9,ink);
        b.paint(j*4,side*8.68,2.72,.16,r*4+.8,2.5,(i+j+r)%3?sky:gold);
        b.paint(j*4,side*8.8,.14,.12,r*4+.7,2.8,milk);
        if(levels>4&&r){
          b.paint(j*4,side*9.4,3.8,2,r*4+.48,.22,milk);
          b.paint(j*4,side*10.3,3.8,.15,r*4+1.3,.19,ink);
        }
      }
    }
    b.paint(side*11.1,0,1,18,0,h+1,milk);
    b.box(side*7,0,4,5,h,1.4,ink);
  }
  b.box(0,0,24,18,h,.6,milk);
  for(let j=-7;j<=7;j++)b.paint(j*1.5,10,1.51,3,3.45,.6,j%2?milk:c);
  if(title)b.banner(title,h+1,8.75,21,3.8);
}
export function palm(p,x,z,i){
  const b=unit(p,x,z,'palm'),h=7+i%6;
  b.box(0,0,.8,.8,0,h,wood);
  for(let j=0;j<8;j++){
    const t=j*tau/8+i,u=Math.cos(t),v=Math.sin(t);
    b.pipe([0,h,0],[u*2,h+2,v*2],.26,leaf,4,1);
    b.pipe([u*2,h+2,v*2],[u*5,h-j%3,v*5],1,j%2?leaf:0x82bd46,4,.05);
  }
  for(let j=0;j<3;j++)b.ball(Math.cos(j*2)*.55,h-.4,Math.sin(j*2)*.55,.5,gold);
}
export function arch(p,x,z,title,c,clown=false){
  const b=unit(p,x,z,'gateway');
  for(const s of [-1,1]){
    for(let j=0;j<7;j++)b.box(s*15,0,3,3,j*2,2,j%2?milk:c);
    b.pipe([s*15,14,0],[s*15,22,0],3,c,10,.1);
    b.ball(s*15,22,0,.85,gold);
    if(clown)for(let j=0;j<5;j++)b.ball(s*(8+2*Math.sin(j)),19+j*2,0,2.6,red);
  }
  b.banner(title,12,0,28,5,c);
  for(let j=-11;j<=11;j++)for(const y of [9,15])b.ball(j*1.2,y,.2,.34,gold);
  if(!clown)return;
  b.hit(0,0,14,13,15,15);b.hit(0,0,8,8,30,6);
  b.ball(0,23,0,8.6,milk);b.ball(0,22,8,2.4,red);
  for(const s of [-1,1]){
    b.ball(s*3,25,7.6,1,ink,1.8);b.ball(s*3,25.7,8.45,.33,milk);
    b.ball(s*5,21,6.6,1.4,pink);
  }
  for(let j=-6;j<6;j++){
    const pt=i=>[i*.8,18+.08*i*i,7.25-.035*i*i];
    b.pipe(pt(j),pt(j+1),.52,red);
  }
  b.pipe([0,30,0],[0,30.7,0],6,ink,18);
  b.pipe([0,30,0],[0,36,0],4,ink,18,5);
  b.pipe([0,31,0],[0,32,0],4.4,red,18,4.6);
}
