import {finish} from './finishes.js';
import {iron,steel,white,wood,sun,sides,pi} from '../sports/parks/kit.js';

const stone=0xd4c9b6,trim=0xf1eedf,bronze=0x38545c;
function masonry(k,c){
 const {east}=c,{box}=k;
 // Running bond returns across both wings. Deep sills stand proud of the brick.
 finish(k,10,10.6,512,512,({rect,stamp})=>{
  rect(0,0,10,10.6,'#c09580');
  for(let j=0;j<53;j++)for(let i=-1;i<20;i++){
   const tones=east?['#a35c46','#b56650','#ae614d','#a86051']:['#8e4836','#984b38','#a74f3d','#954331'];
   rect(-4.75+i*.5+(j%2)*.25,-5.2+j*.2,.476,.18,tones[Math.floor(k.rng()*4)]);
  }
  for(const s of sides)for(const t of sides){
   for(let j=1;j<7;j++)stamp(t*j*10,s*15.51,5.3,s<0?pi:0,true);
   stamp(s*66.38,t*7.5,5.3,s*pi/2,true,15);
  }
 });
 for(const t of sides){
  box(0,t*15.65,10.43,132.6,.68,.35,stone);
  for(const s of sides){
   for(const h of east?[.15,1.07,4.36,5.11,9.86]:[.12,4.5]){
    box(s*35.5,t*15.63,h,61,.33,h<1?.66:.18,stone);
   }
   for(let j=1;j<6;j++){
    const u=s*10*j;
    box(u+s*4.79,t*15.74,.68,.46,.71,9.72,east?0x994734:0x76372b);
    for(const h of [0,5]){
     for(const a of sides)box(u+a*3.85,t*15.73,h+.9,.11,.29,3.18,trim);
     box(u,t*15.78,h+3.92,8,.34,.19,trim);
     for(const i of [-3,-1,1,3])box(u+i*.952,t*15.75,h+1.13,1.78,.09,.09,trim);
    }
   }
   box(s*60,t*15.81,1.18,2.91,.59,8.42,c.color);
   for(const h of [1.5,8.96])box(s*60,t*16.14,h,2.88,.09,.15,east?sun:white);
   k.label(s*60,t*16.17,5.4,2.54,2.53,east?'EH':'H',c.color,t<0?pi:0,east?sun:white);
  }
 }
}
function entry(k,c){
 const {box,rod,label}=k,{east,color}=c;
 if(east){
  for(const s of sides){
   box(s*7,18,0,2.25,5.68,11.8,0xa55740);
   for(const h of [.24,4.08,8.28,11.41])box(s*7,18,h,2.39,5.84,.29,stone);
  }
  box(0,19,9.65,16,3.51,2.12,0x9d5039);
  box(0,19,11.78,16.7,4,.28,stone);
  label(0,20.8,10.72,12.3,1.22,'EAST HAVEN HIGH SCHOOL',0x924835,0,white);
  for(let j=-4;j<=4;j++)box(j*1.12,18.24,4.87,.09,.21,4.8,bronze);
  box(0,20,4.2,17.9,6.85,.41,color);
  box(0,23.47,4.23,17.92,.13,.18,sun);
  label(0,23.55,4.96,15.7,1.12,'HOME OF THE YELLOWJACKETS',color,0,sun);
 }else{
  // Faceted barrel bay with a projecting round cornice and a fan of soffit ribs.
  for(let j=-6;j<=6;j++){
   const a=j*.217,x=6.39*Math.sin(a),z=14.38+6.39*Math.cos(a);
   for(const h of [4.33,10.55])box(x,z,h,1.57,1.18,.36,trim,a);
   box(x,z,4.61,.13,.26,5.95,trim,a);
   rod(0,14.38,4.36,x,z,4.36,.077,stone);
  }
  box(0,21.01,3.46,15.8,.54,1.03,color);
  label(0,21.31,3.97,15.66,.99,'JAMES HILLHOUSE HIGH SCHOOL',color);
  for(const s of sides){
   box(s*6.97,19.83,1.02,1.22,.39,8.71,stone);
   box(s*6.97,20.04,1.22,.98,.13,8.36,bronze);
   for(let i=0;i<5;i++)box(s*6.97,20.13,2+i*1.7,1,.13,.11,trim);
  }
 }
 for(const s of sides){
  for(let i=0;i<2;i++){
   const x=s*(3.71+i*1.43);
   box(x,18.84,.04,1.43,.28,3.42,trim);
   box(x,19.01,.41,1.22,.14,2.78,bronze);
   box(x,19.13,1.09,1.36,.09,.12,trim);
   rod(x-s*.45,19.22,1.01,x-s*.45,19.22,1.54,.045,white);
  }
  box(s*2.83,18,.03,.15,2.05,3.33,trim);
  box(s*2.83,18.04,.29,.19,1.88,2.86,bronze);
  for(const x of [1,4])box(x*s,19,4.09,1.31,.66,.09,white);
  for(const x of [3.4,5.4]){
   rod(x*s,20,.14,x*s,20,1.04,.14,iron);
   rod(x*s,20,.81,x*s,20,.94,.149,east?sun:white);
  }
 }
}
function courtyard(k,c){
 const {box,oval,rod,label}=k;
 finish(k,130,12,1536,160,({rect,shadow,grid,stamp})=>{
  rect(0,0,130,12,'#c3bba8');grid(2,2,'#948d82',.09);
  for(const s of sides){
   rect(0,s*5.41,130,.6,'#915445');rect(s*8,0,.56,12,'#915445');
   shadow(s*7,-3,10,12);
  }
  // The Hillhouse gym begins at local x=22.5, z=21.
  shadow(0,-5,58,9,.6);
  stamp(0,21.79,.068,0,false,130,12,c.east?1:87/130);
  stamp(0,-20.85,.07,pi,false,130,10.2);
 });
 for(const s of sides){
  for(const [x,z] of [[s*16,26],[s*28,26],[s*18,-20],[s*30,-20],[s*56,-20]]){
   if(!c.east&&z>0&&x>22)continue;
   rod(x,z,0,x,z,5.35,.245,0x5d4936);
   for(let i=0;i<9;i++){
    const a=i*pi*2/9,u=x+Math.sin(a)*1.72,v=z+Math.cos(a)*1.72;
    rod(x,z,2.61,u,v,5+i%2,.092,wood);
    oval(u,v,5.42+i%2,3.79,3.51,4.13,[0x48793b,0x5d9247,0x386439][i%3]);
   }
   oval(x,z,7.4,4.6,4.4,4.11,0x79a54a);
   if(z<0)box(x,z,.09,4,3,.41,stone);
   else for(let j=0;j<21;j++)oval(x-2.44+j*.247,z+1.5+Math.sin(j)*.36,1.07,.54,.52,.44,j%3?0xfbf0e1:0xb82151);
  }
  for(const [x,z] of [[s*10.45,22.6],[s*24,-18],[s*49,-23]]){
   for(let i=0;i<5;i++){
    box(x,z+i*.17,.49,4.35,.14,.11,wood);
    box(x,z, .68+i*.14,4.35,.1,.11,wood);
   }
   for(const t of sides)box(x+t*1.8,z+.3,.1,.14,.61,.52,iron);
  }
  const x=s*9.55;
  rod(x,25,0,x,25,10,.107,steel);
  box(x,25,5,2.22,.17,4.42,c.color);
  for(const h of [5.16,8.95])box(x,25.11,h,2.2,.1,.16,c.east?sun:white);
  label(x,25.112,7.21,2.09,2.12,c.east?'EH':'H',c.color,0,c.east?sun:white);
  for(const z of [-21,22]){
   if(!c.east&&s>0&&z>0)continue;
   const u=37*s;
   rod(u,z,.07,u,z,5.56,.105,iron);box(u,z,5.36,1.32,.71,.37,iron);box(u,z,5.23,1.14,.65,.13,white);
   for(let i=0;i<8;i++){
    const v=u+s*(1+i*.71);
    for(const t of sides)rod(v,z+t*.57,0,v,z+t*.57,1,.05,steel);
    rod(v,z-.58,1,v,z+.58,1,.058,steel);
   }
  }
 }
}
export function frontage(k,c){
 masonry(k,c);entry(k,c);courtyard(k,c);
}
