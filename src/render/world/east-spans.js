// Ferry Street’s bascule houses and ironwork follow the New Haven 2019 bridge report, sheet 14.
// Road deck elevation and width are independent of the travel lanes underneath.
import { woodwardCircle } from './woodward-circle.js';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam,framed } from '../arena/boxes.js';

const concrete=0xb8b0a2,dark=0x353341,black=0x26242a,steel=0x53616a,stone=0x9d9082;
const trim=0xf0e1ca,maroon=0x773e36,iron=0x4d2a2c,amber=0xf5c04d,yellow=0xecac3c,glass=0x394d5b;
function tower(q,s,p,detail){
  const {x,z,y,j}=p,yaw=s.yaw;
  const block=(hx,hz,y0,y1,col)=>drawBeam(q,{x,z,yaw,hx,hz,y0:y+y0,y1:y+y1},col,'panel',7);
  const place=framed({x,z,yaw});
  function box(u,v,w,d,b,h,color){
    const [x,,z]=place(u,0,v);
    drawBeam(q,{x,z,yaw,hx:w/2,hz:d/2,y0:y+b,y1:y+h},color,'panel',6);
  }
  block(2.68,4.25,-y-1,-3.5,0x665858);
  block(2.55,4,-3.53,-2.56,0x766b5c);
  block(2.28,3.65,-2.6,j>0?4.03:.57,stone);
  block(2.49,3.83,.28,.7,concrete);
  block(2.42,3.79,.7,.81,trim);
  for(const u of [-1,1])for(const v of [-1,1])box(u*2.17,v*3.56,.61,.63,-4.82,j>0?4.18:1.2,concrete);
  if(j<0)return;
  block(2.48,3.82,3.38,3.7,concrete);
  block(2.58,3.93,3.7,3.98,trim);
  block(2.29,3.64,3.98,6.35,glass);
  for(const u of [-1,1]){
    for(let i=-3;i<=3;i++)box(u*2.29,i*1.18,.14,.155,3.92,6.34,iron);
    for(let i=-1;i<=1;i++)box(i*1.09,u*3.66,.14,.155,3.92,6.3,iron);
    for(const v of [-1,1])box(u*2.26,v*3.63,.27,.27,3.9,6.45,maroon);
  }
  block(2.41,3.75,4,4.55,maroon);
  block(2.38,3.74,5.75,5.83,iron);
  block(2.48,3.82,6.22,6.42,iron);
  block(2.66,3.97,6.39,6.55,maroon);
  block(2.54,3.89,6.55,6.65,black);
  block(2.26,3.64,6.65,6.92,steel);
  if(!detail)return;
  for(const side of [-1,1]){
    for(let t=-6;t<6;t++){
      const h=t*.51;
      box(side*2.28,0,.06,7.23,h,h+.03,0x7c7061);
      for(let i=-2;i<=2;i++){
        const v=i*1.13+(t%2)*.43;
        box(side*2.28,v,.06,.04,h,h+.51,0x7c7061);
      }
    }
    for(const i of [-1,0,1]){
      box(i*1.09,side*3.65,.62,.06,1.53,2.84,iron);
      box(i*1.09,side*3.69,.49,.05,1.61,2.76,glass);
      box(i*1.09,side*3.72,.92,.18,1.35,1.53,trim);
    }
  }
  box(-2.3,0,.17,1.18,.02,2.43,iron);
  box(-2.39,0,.08,.96,.03,2.22,maroon);
  box(-2.45,0,.04,.8,1.15,2.14,glass);
  box(.83,.91,.062,.062,6.86,8.85,black);
}
function signal(q,s,t,j){
  const {at,yaw}=s;
  const box=(u,d,w,h,a,b,c)=>{
    const [x,y,z]=at(t+d,u*j);
    drawBeam(q,{x,z,yaw,hx:w,hz:h,y0:y+a,y1:y+b},c,'panel',5);
  };
  box(7.23,0,.13,.13,.18,7.83,iron);
  box(7.23,0,.29,.29,0,.81,maroon);
  box(5.06,0,2.35,.115,7.46,7.67,iron);
  box(3.36,0,.57,.14,6.24,7.52,black);
  for(const d of [-.15,.15])for(const u of [3.1,3.62])box(u,d,.171,.04,6.71,7.06,0x8c4133);
  box(6.89,0,.49,.42,.58,1.16,amber);
  box(6.89,0,.084,.091,1.14,6.26,trim);
  for(let i=0;i<6;i++)box(6.89,0,.094,.099,1.37+i*.84,1.71+i*.84,0xad3f39);
}
function lamp(q,s,t,j){
  const {at,yaw}=s,u=(s.width*.5-.36)*j;
  const box=(u,w,a,b,c)=>{
    const [x,y,z]=at(t,u);
    drawBeam(q,{x,z,yaw,hx:w,hz:.077,y0:y+a,y1:y+b},c,'panel',8);
  };
  box(u,.091,.15,7.84,steel);
  box(u-j*.74,.82,7.69,7.82,steel);
  box(u-j*1.54,.38,7.52,7.73,black);
  box(u-j*1.54,.32,7.47,7.55,0xffdfa1);
}

export function eastDeck(s,detail){
  if(s.circle)return woodwardCircle(s,detail);
  const q=createMeshBuilder(),{at,l,width,lanes,yaw,ferry,id}=s;
  const half=width*.5,frontage=id===101975167||id===101975159;
  const sheet=(a,b,u,h,v,k,color)=>q.quad([at(a,u,h),at(a,v,k),at(b,v,k),at(b,u,h)],color);
  const n=Math.ceil(l/2),len=l/n;
  const level=id===101975159?.042:0;
  for(let i=0;i<n;i++){
    const a=i*len,b=a+len,t=(a+b)*.5,leaf=ferry&&t>=54.66&&t<=85.6;
    sheet(a,b,-half,level,half,level,leaf?0x4c4948:0x5c5b5d);
    sheet(a,b,-half,-.92,half,-.92,dark);
    for(const j of [-1,1]){
      if(!s.side(t,j))continue;
      const edge=half*j,lip=(half-.39)*j,walk=(ferry?6.55:half-(frontage?.61:1.64))*j;
      sheet(a,b,walk,.154,lip,.154,concrete);
      sheet(a,b,walk,0,walk,.154,stone);
      sheet(a,b,edge,-.93,edge,.27,ferry?maroon:concrete);
      sheet(a,b,edge,-1.15,edge,-.82,ferry?iron:steel);
      sheet(a,b,lip,.13,edge,.27,stone);
      if(ferry){
        sheet(a,b,lip,.33,lip,1.34,maroon);
        sheet(a,b,lip,1.34,edge,1.34,iron);
      }else{
        sheet(a,b,lip,.15,lip+.13*j,.95,concrete);
        sheet(a,b,edge,.27,edge,.95,stone);
        sheet(a,b,lip+.13*j,.95,edge,.95,trim);
      }
      if(!detail)continue;
      const [x,y,z]=at(t,edge-.19*j);
      drawBeam(q,{x,z,yaw,y0:y+.14,y1:y+1.37,hx:.084,hz:.087},ferry?iron:steel);
      sheet(a,b,lip-.012*j,1.24,lip-.012*j,1.35,ferry?iron:steel);
      if(ferry){
        sheet(a,b,edge+.02*j,-.64,edge+.02*j,-.36,iron);
        for(let k=0;k<5;k++)sheet(a+k*.395,a+k*.395+.045,lip-.01*j,.42,lip-.01*j,1.22,iron);
      }
      const lane=walk-j*(ferry?1.79:.43);
      sheet(a,b,lane,level+.019,lane+.14*j,level+.019,trim);
      if(!frontage){
        const w=ferry?.486:.155;
        sheet(a,b,w*j,.018,(w+.134)*j,.018,yellow);
        if(lanes===4&&i%5<2)sheet(a,b,j*3.42,.02,j*3.58,.02,trim);
      }
      if(i%5===0)sheet(a,a+.27,lip-.023*j,.68,lip-.023*j,.83,amber);
    }
    if(detail&&leaf)for(let k=0;k<10;k++)sheet(a+k*.19,a+k*.19+.044,-6.52,.008,6.52,.008,black);
    if(detail&&ferry&&i%2===0)sheet(a,a+.138,-.48,.018,.48,.018,yellow);
    if(detail&&id===101975167&&i%5<2)sheet(a,b,.086,.018,-.086,.018,trim);
  }
  if(ferry){
    for(const p of s.posts)tower(q,s,p,detail);
    for(const j of [-1,1]){
      signal(q,s,l*.5-j*33,j);
      for(let i=1;i<=5;i++)lamp(q,s,l*i/6,j);
    }
    for(const pier of s.piers){
      const y=pier.y1+1;
      drawBeam(q,pier,stone,'panel',3.6);
      drawBeam(q,{...pier,hx:9,hz:2.77,y0:y-1.88,y1:y-.82},concrete,'panel',4.71);
    }
  }else if(!frontage)for(const j of [-1,1])for(const u of [.2,.75])lamp(q,s,l*u,j);
  return q.build();
}
