import {dressClub} from './club-history.js';
import {Group} from 'three';
import {clubLights} from './club-light.js';
import {H} from '../../stages/crossroads/ny-rooms.js';
import {signature} from './ny-signature.js';

const brass=0xffba64,steel=0xc4c4df,black=0x130f1c,cream=0xffe5b6,pi=Math.PI;
export function nyClubView(a){
 const g=new Group(),o=a.club;
 for(const [i,f]of a.layout.floors.entries()){
  const l=clubLights({...a,y:a.y+i*H,layout:f});
  l.led=(x,y,z,w,h,d,col,r=0)=>l.box(x,y,z,w,h,d,col,r,true);
  shell(l,o,f,i);
  furniture(l,o,f);
  signature(l,o,f,i);
  g.add(dressClub({...a,layout:f},l,i));
 }
 return g;
}

function shell({box,led,post,label},o,f,i){
 const {W,D,red,gold,title,style}=o;
 const width=f.cut?W-4.4:W;
 const floor=(x,z,w,d)=>box(x,.021,z,w,.036,d,f.patio?0x90664c:f.dinner?0x713525:0x362536);
 floor((width-W)/2,0,W+width,2*D);
 if(f.cut)for(const s of [-1,1])floor(W-2.2,s*(D+8.58)/2,4.4,D-8.58);
 if(!i){
  label(title,0,style==='rick'?7.43:7,D+1.32,11.3,1.92,red,0,style==='rick'?
    'C A B A R E T   •   S T E A K H O U S E':'N E W   Y O R K     •     2 1 +');
  for(let n=-15;n<=15;n++){
   const z=D+3.36-.003*n*n;
   post(n*.36,5.56,z,.055,.14,cream,true);
   if(style==='rick'){
    box(n*.36,6.1,z,.38,.77,.29,black,n*.018);
    led(n*.36,6.1,z+.17,.38,.42,.1,red,n*.018);
   }
  }
  for(const s of [-1,1]){
   for(let j=0;j<3;j++)led(s*(3.27+.21*j),2.8,D+.26,.095,5.6,.12,j===1?gold:red);
   for(let n=0;n<4;n++){
    const x=s*(4.6+n*1.62);
    box(x,3.6,D+.27,1.54,6.65,.14,black);
    led(x,3.6,D+.4,.06,6.45,.11,n%2?red:gold);
   }
   for(let k=0;k<3;k++){
    post(s*2.9,.59,D+1+1.5*k,.075,1.18,brass);
    post(s*2.9,1.22,D+1+1.5*k,.12,.12,brass);
   }
   box(s*2.9,1.05,D+2.5,.09,.08,3.1,0xa52642);
  }
  box(0,.05,D,5.1,.05,8,0x9d1734);
 }else if(!f.patio){
  for(let n=-4;n<=4;n++){
   box(n*2.35,4,D+.25,2.17,5.8,.12,black);
   for(const s of [-1,1])led(n*2.35+s*.89,4,D+.35,.07,5.52,.07,red);
  }
  label(f.name,0,4.4,D+.44,9,1.9,gold);
 }
 if(!f.patio){
  for(const s of [-1,1]){
   const x=s*(W-.245);
   for(let z=-D+1;z<D-1;z+=1.25)box(x,3.97,z,.12,7.95,1.17,0x382339);
   for(const y of [.32,6.95,7.25])led(x-s*.1,y,0,.04,.068,2*D,y<7?gold:red);
   for(let z=-D+1;z<D;z+=3.6)led(x-s*.12,5.72,z,.09,2.36,.085,red);
  }
  for(const y of [5.9,7.2])led(0,y,-D+.23,2*W,.06,.06,red);
  for(let z=-D+1;z<D;z+=3.6){
   box((width-W)/2,7.79,z,width+W,.37,.5,black);
   led((width-W)/2,7.59,z,width+W,.04,.11,red);
  }
 }
 if(f.stairs||f.cut){
  for(const s of [-1,1])led(W-4.4+s*.1,.5,0,.05,.085,17,gold);
  if(f.stairs){
   for(let n=0;n<22;n++)led(W-2.2,n*.375+.29,8.59-n*.78,4.15,.055,.05,n%4?gold:red);
   label(style==='blue'?'Sky Suites':['Steakhouse','Crystal Room','Rooftop'][i],W-2.2,6.7,8.78,4.08,1.04,gold);
  }
 }
 for(const [j,name] of f.rooms.entries()){
  const s=j?1:-1,z=f.rear,x=s*4.95;
  label(name,x,6.05,z+.15,4.8,1.17,gold);
  for(const side of [-1,1]){
   led(x+side*2.08,2.76,z+.16,.084,5.5,.12,red);
   for(let n=0;n<6;n++)post(x+side*(2.34+n*.21),3.8,z+.19,.15,7.6,n%2?0x591539:0x99264b);
  }
  if(f.kitchen&&!j)continue;

  const narrow=f.cut&&s>0,k=narrow?-1:s,u=narrow?1.1:s*(W-2),table=u-k*2;
  const leather=f.crystal?0x973344:f.sports?0x284482:f.facets?0x653685:0x922748;
  for(let n=-5;n<=5;n++){
   const v=z-3.6+n*.444;
   box(u, .86,v,1.41,.19,.43,leather);
   post(u+k*.46,1.52,v,.275,1.44,leather);
   for(const y of [1.24,1.78])post(u+k*.19,y,v,.049,.075,brass);
  }
  for(const j of [-1,1])box(u,1.13,z-3.6+j*2.47,1.41,.71,.23,leather);
  post(table,1.11,z-3.6,1.1,.15,black);
  post(table,1.04,z-3.6,1.09,.055,gold,true);
  bottle({post},table,1.19,z-3.6,gold);
  for(const j of [-1,1]){
   post(table,1.4,z-3.6+j*.6,.13,.41,steel);
   post(table,1.63,z-3.6+j*.6,.116,.044,0xa32c51);
  }
  const mid=s*(narrow?4:5.4);
  for(let n=-6;n<=6;n++){
   const h=3.6+2.67*Math.cos(n*.39);
   box(mid+n*.54,3.93,-D+.28,.5,h,.11,leather);
   led(mid+n*.54,3.93+h/2,-D+.36,.49,.08,.08,gold);
   led(mid+n*.54,3.93-h/2,-D+.36,.49,.08,.08,red);
  }
  label(name,mid,3.8,-D+.44,5.2,1.26,red);
  for(let n=-4;n<=4;n++)post(mid+n*.68,6.61,z-3.6,.058,1.5+.9*Math.cos(n),gold,true);
  for(const j of [-1,1]){
   const v=z-3.6+j*2.5;
   box(.18*s,3.65,v,.19,4,.36,brass);
   led(.31*s,3.65,v,.13,3.34,.14,cream);
  }
  for(let n=0;n<3;n++)box(mid,.05+n*.004,z-3.6,6-n*.26,.01,5.5-n*.24,n===1?brass:leather);

 }
}

function bottle({post},x,y,z,color){
 post(x,y+.19,z,.104,.38,color);post(x,y+.46,z,.05,.18,color);
 post(x,y+.532,z,.061,.07,brass);post(x,y+.22,z,.108,.13,cream);
}
function furniture(l,o,f){
 const {box,post,led,fixture}=l,{W,red,gold}=o;
 for(const [x,z,w,d]of f.stages){
  box(x,.52,z,w+.08,.09,d+.07,black);
  for(const s of [-1,1]){
   led(x+s*w/2,.34,z,.09,.12,d,gold);
   led(x,.34,z+s*d/2,w,.12,.09,red);
   led(x+s*(w/2-.22),.58,z,.055,.035,d-.3,red);
   for(let j=-w/2+.18;j<w/2;j+=.38)post(x+j,.58,z+s*(d/2-.14),.053,.045,cream,true);
  }
  for(const k of w>10?[-1,1]:[0]){
   const u=x+k*3.5;
   post(u,4,z,.07,7,steel);post(u,.62,z,.38,.09,brass);
   post(u,7.52,z,.69,.22,gold,true);
   for(const s of [-1,1])fixture(u+s*1.55,7.29,z,1.94,6.71,s>0?gold:red);
  }
 }
 for(const [x,z,d]of f.bars){
  const s=Math.sign(x);
  box(x,1.32,z,1.64,.16,d+.19,black);
  led(x-s*.72,1.19,z,.08,.075,d,gold);
  for(let n=-d/2+.22;n<d/2;n+=.41)box(x-s*.68,.6,z+n,.11,1,.26,0x7c4930);
  const back=s*(W-.73);
  box(back,2.1,z,.51,4.2,d,black);
  for(let j=0;j<3;j++){
   const y=1.46+j*.94;
   box(back-s*.26,y,z,.55,.1,d,brass);
   led(back-s*.57,y,z,.055,.06,d,j===1?gold:red);
   for(let n=0;n<2*d;n++)bottle(l,back-s*.34,y+.06,z-d/2+.28+n*.49,
    [0xbd6128,0x348874,0x872d40,steel,0x436cac][(j*3+n)%5]);
  }
  for(let n=-d/2+.94;n<d/2;n+=1.85){
   const u=x-s*1.35;
   post(u,.49,z+n,.085,.97,steel);post(u,.09,z+n,.4,.08,steel);
   post(u,.98,z+n,.43,.15,0xa82b54);
   post(x,2.99,z+n,.21,.21,cream,true);
   if(!f.patio)post(x,5.5,z+n,.031,4.97,brass);
   else post(x,2.19,z+n,.037,1.66,brass);
   post(x,3.17,z+n,.34,.29,black);
   post(x,1.48,z+n,.18,.04,cream);
   post(x,1.63,z+n,.12,.28,steel);
  }
 }
 for(const [x,z]of f.seats){
  const leather=f.patio?0xcbb69b:f.dinner?0x952828:f.dj||f.sports?0x244582:f.facets?0x54288f:0xa52e4e;
  for(let j=-4;j<=4;j++){
   post(x+j*.38,1.29,z-1.34,.22,1.34,leather);
   for(const h of [1.19,1.57])post(x+j*.38,h,z-1.12,.045,.06,brass);
   box(x+j*.38,.82,z-.9,.367,.2,1,leather);
  }
  box(x,.35,z-.47,3.57,.08,.05,brass);
  led(x,.18,z-.451,3.57,.04,.05,gold);
  for(const s of [-1,1])box(x+1.74*s,1,z-.75,.23,.41,1.44,leather);
  box(x,1.09,z+.62,1.67,.12,1.36,f.dinner?cream:black);
  for(const s of [-1,1]){
   post(x+.48*s,1.19,z+.8,.26,.052,cream);
   post(x+.48*s,1.32,z+.31,.025,.33,steel);
   post(x+.48*s,1.52,z+.31,.099,.18,0xb14a51);
   if(f.dinner){
    post(x+.48*s,1.245,z+.8,.17,.064,0x742f1e);
    box(x+.48*s-.29,1.18,z+.8,.044,.018,.39,steel);
   }
  }
  post(x,1.33,z+.95,.095,.36,gold,true);
  bottle(l,x,1.15,z+.31,0x317063);
 }
}
