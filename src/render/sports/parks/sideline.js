import {iron,white,steel,sun,red,wood,sides,pi} from './kit.js';
const leaves=[0x235742,0x34714a,0x729e44,0x538f4b,0x638d37,0x88a547];
const shirts=[0xfab937,0x3e859b,0xd95637,0xe9e0cf,0x152745,0x679b77,0xb04849,0x469aca,0x653f6e];
const skin=[0x854526,0xeaaa72,0x6a3620,0xad673e,0xd98d67,0xefbd92];
const pick=(r,list)=>list[Math.floor(r()*list.length)];
export function tree(k,x,z,h){
 const {flat,oval,rod,rng:r}=k,y=flat(x,z),tone=pick(r,leaves);
 const lean=(r()-.5)*h*.18;
 rod(x,z,y-.32,x+lean,z,y+h*.63,h*.034,0x604733);
 for(let j=0;j<7;j++){
  const t=j*2.4,scale=j<5?.22:.08,X=x+lean+Math.sin(t)*h*scale,Z=z+Math.cos(t)*h*scale;
  const Y=y+h*(.61+r()*.16+(j>4?.16:0));
  rod(x+lean*.7,z,y+h*.35,X,Z,Y,h*.013,0x68482e);
  oval(X,Z,Y,h*.47,h*.45,h*(.4+r()*.18),j%2?pick(r,leaves):tone,t);
 }
 for(let i=0;i<5;i++)oval(x+(r()-.5)*2,z+(r()-.5)*2,y+.34,1.7,1.4,.89,pick(r,leaves));
}
export function fan(k,x,z,y,angle,team,seated=true,far=false){
 const {oval,rod,rng:r}=k,c=Math.cos(angle),s=Math.sin(angle),h=.9+r()*.24;
 const shirt=r()<.45?team:pick(r,shirts),face=pick(r,skin);
 const base=y+(seated?0:.79*h),head=base+.75*h;
 oval(x,z,base+.336*h,.535,.36,h*.81,shirt,angle);
 oval(x,z,head,.327,.32,.41,face,angle);
 if(far)return;
 const hat=r()<.37;
 oval(x-s*.034,z-c*.034,head+.128,.35,.362,hat?.171:.234,hat?team:0x352221,angle);
 if(hat)oval(x+s*.137,z+c*.137,head+.083,.33,.262,.048,team,angle);
 const cheer=r()<.12;
 for(const q of sides){
  const X=x+c*q*.211,Z=z-s*q*.211;
  const ex=X+s*.156+c*q*.088,ez=Z+c*.156-s*q*.088,ey=base+(cheer?.75:.284)*h;
  rod(X,Z,base+.541*h,ex,ez,ey,.084,shirt);
  rod(ex,ez,ey,X+s*.37,Z+c*.37,base+(cheer?1.03:.19)*h,.058,face);
  const a=x+c*q*.112,b=z-s*q*.112;
  const ax=a+s*(seated?.4:.057),bz=b+c*(seated?.4:.057),low=base-(seated?.386:.73)*h;
  rod(a,b,base+.085,ax,bz,base-(seated?0:.32)*h,.1,iron);
  rod(ax,bz,base-(seated?0:.32)*h,ax,bz,low,.076,0x30425c);
  oval(ax+s*.06,bz+c*.06,low,.165,.29,.132,white,angle);
 }
}
export function bench(k,x,z,tint,dir=1){
 const {box,rod,flat}=k,y=flat(x,z);
 for(let j=-1;j<=1;j++)box(x+j*.16,z,y+.46,.145,3.1,.066,wood);
 for(const s of sides){
  box(x+dir*.25,z,y+.84+s*.104,.08,3.1,.154,tint);
  rod(x+dir*.227,z+s*1.15,y-.08,x+dir*.227,z+s*1.15,y+1.02,.041,iron);
  rod(x-dir*.17,z+s*1.15,y-.08,x-dir*.17,z+s*1.15,y+.46,.041,iron);
 }
}
export function cooler(k,x,z,color=red){
 const {box,flat,rod}=k,y=flat(x,z);
 box(x,z,y,.64,.48,.43,color);box(x,z,y+.421,.67,.5,.086,white);
 for(const s of sides)box(x,z+s*.25,y+.355,.23,.07,.042,iron);
 for(let j=-1;j<=1;j++){
  rod(x+j*.135,z,y+.509,x+j*.135,z,y+.743,.051,j===0?0x68cde1:white);
  rod(x+j*.135,z,y+.74,x+j*.135,z,y+.792,.03,color);
 }
}
export function shelter(k,x,z,s,tint,sign){
 const {flat,box,rod}=k,y=flat(x,z);
 for(const v of sides){
  bench(k,x,z+v*1.65,tint,s);
  for(const i of sides)rod(x+i*.92,z+v*3.44,y-.3,x+i*.92,z+v*3.44,y+2.54,.051,steel);
 }
 box(x+s,z,y+.12,.105,7,1.11,tint);
 box(x,z,y+2.5,2.48,7.45,.166,tint);
 box(x,z,y+2.66,2.12,7.45,.058,white);
 for(let j=-3;j<=3;j++)box(x,z+j,y+2.698,2.34,.07,.053,steel);
 sign.ribbon(x-s*1.235,z,y+2.39,7.41,.54,-s*pi/2);
 cooler(k,x,z-4.01);
}
export function tower(k,x,z,w,board){
 const {flat,box,rod}=k,y=flat(x,z),h=w*.4;
 for(const s of sides){
  rod(x+s*w*.35,z,y-.32,x+s*w*.35,z,y+3+h,.119,iron);
  rod(x+s*w*.35,z,y+.58,x-s*w*.35,z,y+3.1,.058,steel);
 }
 box(x,z,y+3,w,.43,h,iron);box(x,z,y+3+h,w+.42,.77,.16,white);
 board(x,z+.229,y+3+h*.5,w-.26,h-.23);
}
export function flag(k,x,z,color,h=4){
 const {flat,rod,box,oval}=k,y=flat(x,z);
 rod(x,z,y-.29,x,z,y+h,.035,white);oval(x,z,y+h,.113,.117,.116,sun);
 for(let j=0;j<6;j++)box(x+.058+j*h*.042,z+.045*Math.sin(j),y+h*.82+j*.016,h*.045,.064,h*.153-j*.015,j===0?white:color);
}
export function perimeter(k,sign,w,d,tint,sport){
 const {flat,rod,box}=k;
 for(const s of sides){
  for(let j=-2;j<=2;j++){
   if(j===0)continue; // Keep the cross-field gate clear.
   const x=s*w,z=j*d*.365,span=d*.36,y=flat(x,z);
   sign.ribbon(x,z,y+.61,span-.16,.89,-s*pi/2,(j+2)%3);
   box(x+s*.075,z,y+.1,.11,span-.1,1.02,iron);
   for(const t of sides)rod(x,z+t*(span*.5-.15),y-.28,x,z+t*(span*.5-.15),y+1.11,.034,steel);
  }
  shelter(k,s*(w+1.8),s*d*.45,s,tint,sign);
  for(const q of sides){
   if(sport==='soccer')flag(k,s*(w-2),q*(d-2),sun,1.7);
   for(let j=1;j<=5;j++)tree(k,(5+j*(w-4)/6)*s,q*(d+5+k.rng()*2),5+6*k.rng());
   for(let j=1;j<=3;j++)flag(k,s*(6+2.5*j),q*(d+1),j%2?tint:sun,5);
  }
 }
}
