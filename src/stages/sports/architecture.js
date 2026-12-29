import {site,steel,stone,cream,gold,brick,glass,wood} from '../elm-city/region/kit.js';
import {at} from './grounds.js';

const tau=2*Math.PI,white=0xf4f3e8;
function lamp(b,u,v,h){
 b.box(u,v,.24,.24,0,h,steel);
 b.paint(u,v,h*.25,.45,h-.9,1.2,steel);
 for(let i=-2;i<=2;i++)b.paint(u+i*h*.046,v,h*.037,.52,h-.78,.88,0xffefbd);
}
function hoop(p,a,k){
 const b=site(p,...at(a,0,k*15.2),a.yaw+(k<0?0:Math.PI),a.y);
 b.box(0,0,.2,.22,0,3.62,steel);
 b.paint(0,.64,.15,1.4,3.42,.16,steel);
 b.box(0,1.28,1.86,.09,2.91,1.12,white);
 b.paint(0,1.34,.63,.025,3.03,.49,0xbc4c2a);
 b.paint(0,1.36,.55,.024,3.07,.41,a.color);
 for(let i=0;i<16;i++){
  const t=i*tau/16,x=Math.sin(t),z=Math.cos(t);
  b.paint(x*.23,1.64+z*.23,.098,.035,3.03,.04,0xff5115,t);
  if(i%2===0)b.paint(x*.19,1.64+z*.19,.018,.018,2.65,.38,white);
 }
 return b.a;
}
function bleachers(b,u,v,side,n,color){
 for(let j=0;j<n;j++){
  const x=u+j*.86*side;
  b.box(x,v,.87,11,-.4,.92+j*.48,stone);
  b.paint(x,v,.6,11,.52+j*.48,.14,color);
  for(const sign of [-1,1])b.paint(x,v+5.35*sign,.88,.31,.53+j*.48,.15,cream);
 }
}
function nets(b,u,v,w,h){
 for(let i=-w/2;i<=w/2;i+=.26)b.paint(i+u,v,.023,.023,0,h,cream);
 for(let j=.1;j<h;j+=.22)b.paint(u,v,w,.025,j,.024,cream);
}
function cage(p,a){
 const tall=a.style==='cage',w=tall?9.2:a.style==='rucker'?15:13,d=17,h=tall?5:3;
 for(const k of [-1,1]){
  const b=site(p,a.x,a.z,a.yaw,a.y);
  for(const s of [-1,1]){
   b.box(k*w,s*(d+3.6)/2,.07,d-3.6,0,h,steel);
   // A mesh of open rails rather than an opaque collision wall.
   b.a.boxes.pop();
   for(let i=4;i<=d;i+=.45)b.paint(k*w,s*i,.035,.035,0,h,steel);
   for(let i=.25;i<=h;i+=.4)b.paint(k*w,s*(d+3.6)/2,.04,d-3.6,i,.024,steel);
   for(let i=4;i<=d;i+=3.2)b.paint(k*w,s*i,.11,.11,0,h+.08,steel);
  }
  for(let i=-w;i<=w;i+=2.5)b.box(i,k*d,.1,.1,0,h,steel);
  for(let i=0;i<=h;i+=.32)b.paint(0,k*d,w*2,.04,i,.034,steel);
  if(!tall){
   bleachers(b,k*9.1,-9,k,w===15?6:4,a.color);
   bleachers(b,k*9.1,9,k,w===15?6:4,a.color);
  }
  if(a.style==='rucker'){
   b.paint(0,k*16.9,13,.14,1.2,1.5,0x102835);
   for(let j=-6;j<7;j++)b.paint(j,k*16.8,.6,.1,1.3,.33+.38*((j+7)%4),j%2?gold:a.color);
  }
  lamp(b,k*(w-.6),k*15.8,11);
 }
}
function stadium(p,a){
 const ashe=a.arena,citi=a.style==='queens',face=citi?brick:ashe?steel:0xd8ccad;
 const r=ashe?27:74,n=56,tiers=ashe?3:2;
 for(let i=0;i<n;i++){
  const t=i*tau/n,[x,z]=at(a,r*Math.sin(t),r*Math.cos(t)),b=site(p,x,z,a.yaw+t,a.y);
  b.a.parkCenter={x:a.x,z:a.z};
  const gate=i%14===0,width=d=>(r+d)*2*Math.tan(Math.PI/n)+.12;
  const low=!ashe&&Math.cos(t)<-.46;
  if(!gate&&!(ashe&&(i%14===1||i%14===13))){
   for(let tier=0;tier<(low?1:tiers);tier++){
    const offset=tier*13,y=tier*12;
    for(let j=0;j<7;j++){
     const v=offset+j*1.8,h=y+1.8+j*1.13;
     b.box(0,v,width(v),1.84,-2,h+2,i%7===0?stone:a.color);
     b.paint(0,v+.6,width(v)-.2,.31,h,.52,i%7===0?cream:j%2?0x456185:0x385075);
     b.paint(0,v-.75,width(v),.17,h-.15,.14,cream);
    }
    b.paint(0,offset+11.8,width(offset+12),1.3,y+9.6,2.45,glass);
    b.paint(0,offset+9.6,width(offset+10),3.9,y+11.5,.56,white);
   }
  }
  const back=ashe?39:28,H=low?14:ashe?39:29,W=width(back);
  b.box(0,back,W,2.6,gate?8:-4,H+(gate?-8:4),face);
  for(const sign of [-1,1]){
   b.paint(sign*(W/2-.38),back+1.4,.78,.8,-1,H+2,face);
   if(gate)b.box(sign*(W/2-.37),back,.8,2,-2,10,steel);
  }
  b.paint(0,back+1.38,W-1.5,.3,gate?9:2,H-(gate?11:4),0x263749);
  for(let j=5;j<H-1;j+=5)if(!gate||j>=10)b.paint(0,back+1.6,W,.47,j,.58,face);
  for(let j=-2;j<=2;j++){
   const u=j*(W-1.5)/5;
   b.paint(u,back+1.65,.16,.24,gate?9:2,H-(gate?11:4),face);
   if(!ashe&&!low){
    b.paint(u,back-4,.23,.35,H,2.3,white);
    b.paint(u,back-4,1.58,.44,H+1.9,.45,white);
   }
  }
  b.paint(0,back-3,W,10,H-.46,.65,white);
  if(ashe){
   b.paint(0,back-9,W,21,H+.4,1.1,0xb6bec7);
   if(i%4===1)b.paint(0,back-9,.55,21,H+1.45,1.2,steel);
  }
  if(gate){
   b.paint(0,back+1.97,W,.54,8,2.25,a.color);
   b.sign(a.title.toUpperCase(),0,back+2.3,9.15);
  }
  if(i%7===3)lamp(b,0,back-.6,H+8);
 }
 const screen=site(p,...at(a,0,ashe?-28:-76),a.yaw,a.y);
 for(const k of [-1,1])screen.box(k*(ashe?7:16),0,.8,.8,0,27,steel);
 screen.box(0,0,ashe?19:40,1.8,15,12,0x101c2c);
 screen.paint(0,1,ashe?18:39,.25,15.6,10.8,a.color);
 screen.a.parkCenter={x:a.x,z:a.z};
 screen.sign(a.title.toUpperCase(),0,1.25,23);
 screen.a.bill={accent:gold,w:ashe?16:32};
 for(let j=-5;j<=5;j++)screen.paint(j*(ashe?1.4:3.2),1.18,ashe?1.1:2.75,.18,17,2.1,j%2?gold:cream);
 if(!ashe)for(const k of [-1,1])screen.box(k*65,51,.29,.29,0,19,gold);
}
export function buildGround(p,a){
 const b=site(p,a.x,a.z,a.yaw,a.y);
 b.a.field={...a}; a.host=b.a;
 const {sport,w,d,color}=a;
 if(a.outer)stadium(p,a);
 if(sport==='basketball'){
  if(!a.indoor)cage(p,a);
  a.goals=[hoop(p,a,-1),hoop(p,a,1)];
 }else if(sport==='tennis'){
  b.box(0,0,12.7,.05,0,.96,steel);b.a.boxes.pop();
  for(const k of [-1,1])b.paint(k*6.35,0,.11,.11,0,1.13,steel);
  b.paint(0,0,12.8,.05,.93,.07,white);nets(b,0,0,12.7,.95);
 }else if(sport==='football'||sport==='soccer'){
  for(const k of [-1,1]){
   if(sport==='football'){
    b.box(0,k*56,.22,.22,0,3.1,gold);
    b.paint(0,k*55.4,.17,1.4,2.96,.16,gold);
    b.box(0,k*54.86,5.76,.15,3,.12,gold);
    for(const s of [-1,1])b.box(s*2.82,k*54.86,.11,.11,3.1,8,gold);
   }else{
    for(const s of [-1,1])b.box(s*3.66,k*46,.13,.13,0,2.44,white);
    b.box(0,k*46,7.45,.13,2.4,.13,white);
    b.box(0,k*47.5,7.4,.08,0,2.4,steel);b.a.boxes.pop();
    nets(b,0,k*47.5,7.32,2.4);
   }
  }
 }else{
  for(const k of [-1,1]){
   const u=k*(a.major?28:16);
   b.box(u,a.plate,12,.28,0,2,color);
   for(const i of [-5,5])b.box(u+i,a.plate-1,.2,.2,0,3,steel);
   b.box(u,a.plate,12,3.2,3,.24,color);
   b.paint(u,a.plate-.65,10,.48,.55,.18,wood);
  }
 }
 if(!a.outer&&sport!=='basketball')for(const k of [-1,1]){
  for(const s of [-1,1])lamp(b,k*(w+1),s*(d-3),sport==='tennis'?9:17);
  if(sport!=='tennis')for(const s of [-1,1])bleachers(b,k*(w+.5),s*10,k,a.style==='track'||
    a.style==='quigley'?10:4,color);
 }
}
