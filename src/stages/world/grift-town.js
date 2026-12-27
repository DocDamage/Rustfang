import {unit,palm,milk,red,wood,blue,ink,cyan,sky,gold,tau} from './grift-kit.js';

export const parkEdge=1600,townEdge=2080;
const roads=[155,465,1025,1585,1745,1905,2065];
const paint=[0xbd6658,0xd2ab77,0x689f96,0x9c9383,0xb4653e,0xc9b590];
const shops=['TICKET LOANS','SUNK COST INN','GATEWAY AUTO','LATE CHECKOUT','CLOWN COLLEGE','LOST LUGGAGE',
  'DETOUR DINER','FAMILY DEBT','STUNT RENTALS','COSTUME CARE','SUGAR HIGH','TOW AWAY'];
export const townStarts=[['Grift • Downtown',0,1745],['Grift • Milltown',-1745,0],
  ['Grift • Boardwalk',1745,0],['Grift • Old Town',0,-1745]];
function building(p,x,z,yaw,i,mode){
  const home=mode===2,factory=mode===1;
  const b=unit(p,x,z,home?'house':factory?'workshop':'commercial',yaw);
  const floors=home?1+i%2:factory?2:3+i%6,w=home?20:factory?40:32,d=home?16:factory?42:28,h=floors*4;
  const c=paint[i%6];
  b.box(0,0,w,d,0,h,c);
  if(home){
    for(let j=0;j<6;j++)b.box(0,0,w-3*j,d+1,h+j*.9,.91,ink);
    b.box(6,-4,1.8,2,h,5,wood);
    b.paint(0,d/2+.2,3,.42,0,3.5,wood);
    b.box(0,10,6,4,0,.46,milk);
    b.paint(0,10,7,5,3.6,.4,ink);
  }else{
    b.box(0,0,w+1,d+1,h,.65,milk);
    b.box(5,-3,8,5,h+.65,2,ink);
    b.banner(shops[i%shops.length],h+1,d/2+.5,w*.85,4, i%2?blue:red);
  }
  if(factory){
    for(const s of [-1,1]){
      b.box(s*10,21.2,11,.4,0,6,ink);
      for(let j=0;j<6;j++)b.paint(s*10,21.6,10,.2,j,.83,0x82949a);
    }
    for(let j=0;j<4;j++)b.box(-12+j*8,-5,4,18,h+1,.65,sky);
    if(i%4===0){
      b.box(-12,-12,4,4,h,32,wood);
      for(let k=0;k<6;k++)b.paint(-12,-12,4.2,4.2,h+k*5,1.5,milk);
    }
  }else{
    for(let j=0;j<floors;j++)for(let k=-1;k<=1;k++){
      if(home&&!j&&!k)continue;
      b.paint(k*w*.31,d/2+.14,w*.24,.28,j*4+.63,2.6,ink);
      b.paint(k*w*.31,d/2+.32,w*.21,.12,j*4+.88,2.1,(i+j+k)%4?sky:gold);
      b.paint(k*w*.31,d/2+.4,.24,.18,j*4+.6,2.7,milk);
    }
    if(!home)for(const side of [-1,1]){
      b.paint(side*(w/2+.13),0,.3,d*.74,4,h-6,ink);
      for(let j=1;j<floors;j++)b.paint(side*(w/2+.34),0,.2,d*.76,j*4,.7,milk);
    }
  }
}
function townBlock(p,x,z,yaw,i){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,v)=>[x+c*u+s*v,z+c*v-s*u];
  const mode=Math.abs(x)>1600&&x<0?1:z< -1600?2:i%5===1?2:0;
  for(const k of [-1,1]){
    building(p,...at(0,k*37),yaw+(k===1?0:Math.PI),i+(k+1)*2,mode);
    if(mode===2)building(p,...at(27,k*37),yaw+(k===1?0:Math.PI),i+3,mode);
  }
  if(mode!==2&&i%2===0){
    const b=unit(p,...at(0,0),'parked van',yaw);
    b.box(0,0,4,9,.55,2.6,i%3?cyan:wood);
    b.box(0,2,3.8,4,3,1.35,ink);
    b.paint(0,4.1,3.5,.25,3.1,1,sky);
    for(const k of [-1,1])for(const j of [-1,1])b.box(1.8*k,j*3,1,1.6,0,1.55,ink);
  }
  if(i%2===0)palm(p,...at(-25,51),i);
}
export function linkedTown(p){
  p.parkBounds={minX:-parkEdge,maxX:parkEdge,minZ:-parkEdge,maxZ:parkEdge};
  for(const v of roads)for(const k of [-1,1]){
    const end=townEdge;
    for(const path of [[[-end,v*k],[end,v*k]],[[v*k,-end],[v*k,end]]])
      p.roads.push({width:v<1600?24:18,path});
  }
  for(let side=0;side<4;side++){
    const yaw=side*tau/4,c=Math.cos(yaw),s=Math.sin(yaw);
    const at=(u,v)=>[Math.round(c*u+s*v),Math.round(c*v-s*u)];
    for(const k of [-1,1]){
      const b=unit(p,...at(155*k,1618),'toll gateway',yaw);
      for(const j of [-1,1]){
        b.box(18*j,0,5,8,0,16,blue);
        b.paint(18*j,0,6,9,14,2,gold);
        b.ball(18*j,19,0,3,red);
      }
      b.banner('GRIFTWORLD',14,0,34,6,blue);
      for(let i=-14;i<=14;i++)b.ball(i*1.1,10.6,0,.38,gold);
    }
    const limits=[-1585,-1025,-465,-155,155,465,1025,1585];
    for(let row=0;row<3;row++){
      const v=1665+160*row;
      const edges=limits.slice();
      for(let r=0;r<row;r++){edges.unshift(-1745-r*160);edges.push(1745+r*160);}
      for(let j=1;j<edges.length;j++){
        const L=edges[j-1],w=edges[j]-L,n=Math.floor((w-40)/62);
        for(let i=0;i<n;i++){
          const u=L+20+(w-40)*(i+.5)/n;
          townBlock(p,...at(u,v),yaw,i+j*7+side*3+row*5);
        }
      }
    }
  }
}
