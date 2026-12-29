import {finish} from './finishes.js';
import {red,white,steel,iron,wood,sun,pi,sides} from '../sports/parks/kit.js';
function stage(k,c){
 const {box,rod,label,oval}=k;
 const velvet=0x782238;
 for(const s of sides){
  box(14*s,-9.9,.04,2.4,2.2,10.55,wood);
  for(let i=0;i<5;i++){
   box(14*s,-8.73,1.26+i*1.72,1.91,.21,1.6,0x603a32);
   box(14*s,-8.62,1.33+i*1.72,1.69,.12,1.41,0xc28c51);
  }
  for(let j=0;j<13;j++){
   const u=s*(.51+j);
   oval(u,-9.11,9.79,1.84,1.26,2.16+Math.sin(j*.63)*.97,velvet);
   rod(u,-6.71,1,u,-6.47,1.31,.123,sun);
  }
  for(let j=0;j<5;j++){
   box(11.8*s,-8.38,5.14+j*.69,1.53,.95,.64,iron);
   oval(11.8*s,-7.87,5.47+j*.69,.53,.14,.53,steel);
  }
  for(let j=0;j<7;j++){
   const z=-3+j*2.1;
   for(let i=0;i<10;i++){
    box(s*(3.53+i),z,.53,.89,.7,.1,velvet);
    box(s*(3.98+i),z,.53,.125,.79,.28,wood);
   }
   box(s*2.97,z,.08,.07,.53,.21,sun);
  }
  for(let j=0;j<6;j++){
   const z=-10+j*4;
   box(17.48*s,z,1.1,.29,3.31,7.12,0x562738);
   for(let i=0;i<3;i++)box(17.29*s,z-1+i,1.42,.26,.17,6.57,wood);
   box(17.06*s,z,4.31,.56,.62,1.72,0xffd58b);
  }
 }
 for(const z of [-6,2,9]){
  for(const y of [9.89,10.62])rod(-17,z,y,17,z,y,.113,iron);
  for(let i=-16;i<17;i++){
   rod(i,z,9.9,i+1,z,10.6,.067,steel);
   if(i%3===0){
    rod(i,z,9.86,i,z-.27,9.21,.26,iron);
    oval(i,z-.28,9.19,.43,.49,.39,[0xffca66,0xff8275,0x77c8ff][Math.abs(i/3)%3]);
   }
  }
 }
 box(0,-9.37,10.34,31,1.33,.73,wood);
 box(0,-8.66,10.36,31,.14,.16,sun);
 label(0,-8.51,10.71,13,.87,c.east?'EAST HAVEN   •   PERFORMING ARTS':'HILLHOUSE   •   PERFORMING ARTS',iron,0,sun);
 // Backdrop, stage monitors and a live mic.
 box(0,-13.74,1.07,16.68,.14,7.93,0x273c54);
 label(0,-13.6,5.64,12.6,2.56,'SPRING SHOWCASE',0x273c54,0,0xffdf94);
 rod(0,-8,1,0,-8,2.47,.04,iron);rod(0,-8.21,2.47,0,-7.91,2.53,.08,steel);
 for(const s of sides)rod(0,-8,1.22,s*.36,-8,1.08,.042,iron);
}
function dining(k,c){
 const {box,rod,label,oval}=k;
 for(const s of sides){
  const x=s*10;
  for(let i=-2;i<=2;i++){
   const a=x+i*2;
   box(a,-12.32,.22,1.83,.24,3.47,iron);
   box(a,-12.16,1.28,1.61,.16,2.17,0x5b7e8b);
   for(let j=0;j<3;j++){
    box(a,-12.03,1.32+j*.67,1.62,.3,.084,white);
    for(let n=0;n<4;n++)box(a-.55+n*.37,-11.99,1.404+j*.67,.28,.29,.43,[red,sun,white,c.color][(j+n)%4]);
   }
  }
  box(x,-9.13,.31,10.96,.16,.68,c.color);
  for(let j=-5;j<=5;j++)box(x+j,-9.03,.31,.06,.08,.69,white);
  for(const t of sides){
   rod(x+t*3.8,-9.5,3.92,x+t*3.8,-9.5,7.87,.07,iron);
   label(x+t*2.32,-12,4.77,4.39,1.04,s<0?t<0?'FRUIT  •  YOGURT':'GARDEN  BAR':t<0?
     'PIZZA  •  PASTA':'SOUP  •  RICE',iron);
  }
  for(const u of [6,13])for(const v of [0,5,10]){
   for(const t of sides){
    const a=s*u+t*1.52;
    box(a,v,.84,1.14,.81,.054,c.color);
    oval(a,v,.91,.74,.7,.09,white);oval(a,v,1,.54,.53,.21,t>0?red:0x9fc24c);
    box(a+.41,v,.91,.19,.22,.37,white);box(a+.41,v,1.21,.21,.23,.11,red);
   }
   box(s*u,v,.84,.35,.32,.4,steel);box(s*u,v,1.22,.29,.14,.13,white);
  }
  label(s*17.35,6,4.4,10,2.51,c.east?'EAST HAVEN    /    EH':'HILLHOUSE   /   H',c.color,-s*pi/2,c.east?sun:white);
 }
}
function stacks(k,c){
 const {box,label}=k;
 for(const s of sides){
  for(let j=0;j<4;j++)for(const t of sides){
   const x=s*(5+j*3.6),z=t*5.43;
   box(x,z,.06,1.16,.2,2.36,wood);
   label(x,z-t*.123,1.9,1.05,.54,(s===1?'B':'A')+(j+1),c.color,t===1?pi:0);
   box(x,t*9,2.34,1.15,7.31,.11,0xc7995e);
  }
  label(s*10,3.78,4.23,9,1.17,s<0?'FICTION   /   LITERATURE':'SCIENCE   /   HISTORY',c.color);
  for(const t of sides)box(s*10+t*3.81,3.78,4.79,.08,.08,3.12,steel);
 }
}
export function assembly(k,c){
 const {kind,color}=c,{box,rod}=k,theater=kind==='theater',diningRoom=kind==='dining';
 const tone=theater?'#592939':diningRoom?'#ded6c4':'#7b8c92';
 finish(k,35.45,29.7,768,640,({rect,grid,shadow,stamp})=>{
  rect(0,0,36,30,tone);grid(.75,.75,'#141e3329',.045);
  for(const s of sides){
   rect(s*2.19,0,.14,30,theater?'#cca961':'#284067');
   rect(s*2.44,0,.055,30,'#efc364');
   if(theater)for(let j=0;j<7;j++)shadow(s*8,-3+j*2.1,17,3.72,.85);
   else if(diningRoom){
    shadow(s*10,-10,19,7,.72);
    for(const x of [6,13])for(const z of [0,5,10])shadow(s*x,z,9.6,5.81,.61);
   }else for(let i=0;i<4;i++)for(const v of [-9,9])shadow(s*(5+i*3.6),v,4,13,.68);
   shadow(s*17,0,8,57,.6);
  }
  stamp(0,0,.053);
 });
 for(const t of sides){
  box(t*17.49,0,.08,.17,29.3,.4,color);
  for(const s of sides){
   box(t*17.53,s*9.69,5.85,.16,9.84,.44,color);
   box(t*11.35,s*14.52,5.85,12.78,.12,.44,color);
   box(t*11.35,s*15.78,4.98,13,.33,.53,color);
   for(let j=-2;j<=2;j++){
    box(t*11.35+j*2.41,s*15.64,1.29,2.31,.19,3.55,0x335775);
    box(t*11.35+j*2.41,s*15.79,3.21,2.38,.14,.15,white);
   }
  }
 }
 if(theater)return stage(k,c);
 for(let j=-3;j<=3;j++)for(const x of [-12,-6,0,6,12]){
  const z=j*4;
  rod(x,z,6.79,x,z,7.93,.063,iron);
  box(x,z,6.51,4.1,1.13,.31,steel);box(x,z,6.42,3.91,.98,.13,white);
 }
 if(diningRoom)dining(k,c);else stacks(k,c);
}
