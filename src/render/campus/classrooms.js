import {learning} from './learning.js';
import {frontage} from './frontage.js';
import {iron,steel,white,wood,sun,red,sides,pi} from '../sports/parks/kit.js';
const teal=0x136271,ivory=0xe6e1cc,light=0xfffbe5,oak=0xb97c4c,slate=0x214844;
const books=[red,teal,sun,0x6c84ac,ivory];
function station(k,x,z,y,type,s,color,i){
 const {box,oval,rod}=k;
 box(x,z,y,.11,.7,.65,iron);
 box(x,z-s*.91,y,.66,.58,.45,color);
 box(x,z-s*1.18,y+.42,.66,.09,.45,color);
 if(type==='digital'){
  box(x,z+s*.27,y+.76,.14,.14,.45,steel);
  box(x,z+s*.27,y+.94,.96,.12,.6,iron);
  box(x,z+s*.2,y+1,.85,.035,.48,i%2?teal:0x73c3d7);
  box(x,z-s*.18,y+.77,.65,.28,.04,ivory);
  for(let j=0;j<5;j++)box(x-.13+(j%2)*.07,z+s*.17,y+1.08+j*.08,.31+j*.045,.02,.023,j%2?white:sun);
  oval(x+.51,z-s*.16,y+.81,.17,.22,.095,iron);
 }else if(type==='science'){
  box(x,z,y+.76,.58,.4,.04,steel);
  for(const t of sides){
   oval(x+t*.14,z,y+.94,.24,.24,.29,t===1?0x41bbc5:sun);
   rod(x+t*.14,z,y+.96,x+t*.14,z,y+1.22,.053,white);
  }
  rod(x+.35,z+.32,y+.77,x+.35,z+.32,y+1.46,.025,iron);
 }else if(type==='shop'){
  box(x,z,y+.76,.9,.83,.94,ivory);
  box(x,z-s*.42,y+.88,.72,.05,.58,iron);
  box(x,z-s*.46,y+1.09,.62,.05,.33,0x608395);
  box(x,z,y+1.7,.9,.83,.11,red);
  const f=z-s*.49;
  box(x,f,y+1.39,.69,.06,.059,steel);
  rod(x+.07,f,y+1.39,x+.07,f,y+1.16,.051,iron);
  box(x-.11,f,y+1.09,.38,.08,.08,sun);
  box(x+.51,f,y+1.03,.27,.16,.49,iron);
  box(x+.51,f-s*.09,y+1.29,.19,.03,.16,0x91dbce);
  for(const t of sides)oval(x+.51+t*.059,f-s*.1,y+1.16,.087,.06,.087,t>0?red:sun);
 }else if(type==='music'){
  box(x,z,y+.76,1.42,.58,.11,iron);
  for(let j=0;j<14;j++){
   box(x-.63+j*.095,z,y+.87,.09,.42,.04,ivory);
   if(![2,6].includes(j%7))box(x-.58+j*.095,z+s*.11,y+.91,.057,.22,.04,iron);
  }
 }else if(type==='art'){
  box(x,z,y+.78,.85,.13,1,white);
  oval(x+.17,z-.075*s,y+1.51,.26,.07,.26,sun);
  for(const t of sides){
   oval(x+t*.18,z-.09*s,y+1.11,.49,.064,.48+(i%4)*.09,books[(i+t+5)%5]);
   rod(x+t*.36,z+.08*s,y+.76,x+t*.16,z+.08*s,y+1.93,.043,wood);
  }
  box(x,z-.12*s,y+.82,.83,.03,.24,teal);
 }else{
  box(x,z,y+.77,.53,.39,.06,books[i%5],i*.18);
  box(x,z,y+.837,.46,.34,.02,white,i*.18);
 }
}
function classroom(k,c,r){
 const {u,v,h,course,number,type}=r,{color,east}=c;
 const s=Math.sign(v),frame=east?teal:color,face=s>0?pi:0;
 const {box,rod,label,oval}=k;
 box(u,s*4.1,h+3.19,3.36,.32,.18,frame);
 label(u,s*3.91,h+3.77,4.6,.78,number+'  /  '+course,frame,face);
 box(u-1.41,s*5.36,h,.15,2.48,3.07,oak);
 box(u-1.41,s*5.64,h+1.54,.17,1.08,1.14,0x83abb5);
 box(u-1.28,s*6.33,h+1.03,.22,.12,.12,sun);
 for(const t of sides){
  box(u+t*1.53,s*4.1,h,.16,.33,3.2,frame);
  box(u+t*2.4,s*4.09,h+1.08,1.6,.29,1.6,frame);
  box(u+t*2.4,s*4.09,h+1.17,1.43,.31,1.41,0x77a7b0);
  for(let j=0;j<3;j++){
   const x=u+t*(3.47+j*.55);
   box(x,s*3.79,h,.53,.51,2.03,j===1?frame:color);
  }
  box(u+t*2.4,v,h+4.51,.51,6,.12,light);
  for(const m of sides)for(const row of sides){
   station(k,u+2.56*t+.8*m,v+1.58*row,h,type,s,color,number+m+row);
  }
 }
 box(u,s*14.46,h+.85,6.5,.29,2.57,oak);
 box(u,s*14.28,h+.94,6.3,.12,2.38,slate);
 const text={music:'C   D   E   F   G   A   B',art:'Light   /   Form   /   Value',
   digital:'for (const pixel of frame)',science:'H₂O   +   CO₂   ⇌   H₂CO₃',shop:'CAD    •    CAM    •    CNC'};
 label(u,s*14.19,h+2.16,5.4,1.14,text[type]??course,slate,face);
 box(u,s*14.07,h+.91,6.5,.46,.08,ivory);
 oval(u+4,s*14.35,h+3.26,.84,.15,.84,white);
 rod(u+4,s*14.23,h+3.26,u+4.19,s*14.23,h+3.42,.035,iron);
 rod(u+4,s*14.23,h+3.26,u+4,s*14.23,h+3,.027,iron);
 for(let i=0;i<4;i++){
  const x=u+(i-1.5)*1.92;
  box(x,s*15.54,h+.92,1.8,.18,3,0x457584);
  box(x,s*15.66,h+2.9,1.84,.09,.1,ivory);
  box(x+.91,s*15.62,h+.9,.1,.14,3.1,ivory);
 }
 box(u,s*15.57,h+.73,8.1,.42,.21,ivory);
}
export function classrooms(k,c){
 const {box,label,rod}=k,{east,color}=c;
 for(const r of c.rooms)classroom(k,c,r);
 for(const h of [0,5]){
  for(const t of sides){
   box(56.9*t,0,h+.02,2,28,.028,color);
   box(0,2.57*t,h+.02,112,.16,.026,color);
   label(51*t,0,h+3.95,5.5,1.01,h?'LEVEL 2   /   DOWN':'LEVEL 1   /   UP',color,-t*pi/2);
   for(let j=-6;j<=6;j++)box(j*8,t*1.9,h+4.54,4,.52,.12,light);
  }
 }
 for(const s of sides){
  box(0,s*15.72,4.21,110,.6,.34,color);
  for(let i=0;i<24;i++){
   const z=-10+i*20/24;
   box(62.73*s,z,.004+(z+10)*.25,5.98,.084,.05,white);
  }
  rod(s*65.3,-10,1.1,s*65.3,10,6.1,.074,color);
 }
 // Hillhouse's rounded entry bay and East Haven's blue lintel.
 for(let i=-5;i<=5;i++){
  const a=east?0:i*.227,u=east?i*1.1:Math.sin(a)*6.2,v=east?18:14.32+Math.cos(a)*6.1;
  box(u,v,4.86,east?1.1:1.45,.28,5.7,0x315766,a);
  box(u,v+.18,4.86,.11,.28,5.7,ivory,a);
  for(const y of [5,7,9,10.4])box(u,v+.15,y,east?1.12:1.52,.25,.095,ivory,a);
 }
 frontage(k,c);learning(k,c);
 for(const t of sides){
  const short=!east&&t>0;
  box(short?17.3:t*22,27,.08,short?8.6:18,5,.24,ivory);
  for(let j=-2;j<=(short?-1:2);j++){
   const x=t*22+j*3.22;
   box(x,27,.32,2.96,4,.53,0x416344);
   box(x,27,.85,1.7,2.5,.42,0x668943);
  }
 }
}
export function commons(k,c){
 const {box,label,rod,oval}=k,{kind,color}=c;
 const text={theater:'Performing Arts',library:'Library   /   Media Center',dining:'Dining Commons'}[kind];
 label(0,15.65,6.5,12,1.8,text,color);
 for(const t of sides){
  if(kind==='library'){
   for(let j=0;j<4;j++)for(const v of [-9,9]){
    const x=t*(5+j*3.6);
    for(let l=0;l<4;l++){
     box(x,v,.1+l*.54,1.02,7,.07,oak);
     for(let i=0;i<17;i++)box(x,v+i*.4-3.2,.17+l*.54,.95,.36,.32+(i%3)*.05,books[(i+j+l)%5]);
    }
   }
   for(let j=0;j<4;j++)station(k,t*(6+j*2),0,0,'digital',1,color,j);
   box(9*t,0,.62,8,1,.14,wood);
  }else if(kind==='dining'){
   const x=t*10;
   box(x,-10,1,11.2,1.72,.11,ivory);
   box(x,-10,2,11,1.4,.09,steel);
   for(let i=-4;i<=4;i++){
    box(x+i,-10,1.11,.92,1,.05,iron);
    oval(x+i,-10,1.2,.84,.69,.21,books[(i+4)%5]);
    if(!(i%2))box(x+i,-10,1.1,.07,.07,.9,steel);
   }
   box(x,-13,0,11,1.2,4,steel);
   label(x,-9.5,3.4,8,1.53,t<0?'FRESH   /   SALADS':'HOT   /   TODAY',color);
   for(const v of [0,5,10])for(const u of [6,13])for(const s of sides){
    box(t*u,v+s*1.22,.41,4.95,.55,.14,color);
    for(const j of sides)box(t*u+j*1.86,v+s*1.22,0,.14,.22,.42,steel);
    box(t*u+s*1.92,v,0,.18,1,.7,steel);
   }
  }else{
   for(let i=0;i<7;i++)for(let j=0;j<10;j++)box(t*(3.52+j),i*2.1-2.66,.45,.92,.2,.86,0x8d2942);
   for(let j=0;j<9;j++)box(t*(8.55+j*.65),-10+j%2*.24,1,.75,.7,9,0x952038);
   for(let i=0;i<4;i++)rod(t*(2+i*3),-8,9,t*(2+i*3),-7.4,8,.39,light);
   box(t*7,-11,1,1.32,1.37,2.38,iron);
  }
 }
 if(kind==='theater')box(0,-14,1.03,17,.22,8,ivory);
}