import {iron,steel,white,sun,red,sides,pi} from '../sports/parks/kit.js';

function track(k,indoor){
 const {box}=k,r=indoor?22:34,l=indoor?19:33,lanes=indoor?5:6;
 const clay=indoor?0x298162:0xb85548;
 // Tangential panels and shared radii keep lane markings continuous at the bends.
 function panel(x,z,w,d,y,h,col,a=0){
  if(indoor)box(z,-x,y,w,d,h,col,a+pi/2);
  else box(x,z,y,w,d,h,col,a);
 }
 if(indoor)panel(0,0,r*2,l*2,.025,.024,0x449257);
 for(const s of sides){
  panel(s*(r+lanes*.56),0,lanes*1.12,l*2,.05,.02,clay);
  for(let j=0;j<=lanes;j++)panel(s*(r+j*1.12),0,.077,l*2,.072,.02,white);
  for(let j=0;j<40;j++){
   const a=(j+.5)*pi/40,dx=Math.cos(a),z=Math.sin(a)*s;
   const strip=(R,w,y,color)=>panel(dx*R,s*l+z*R,w,(R+w/2)*.08,y,.017,color,-a*s);
   if(indoor)strip(r/2,r,.026,0x449257);
   strip(r+lanes*.56,lanes*1.12,.05,clay);
   for(let t=0;t<=lanes;t++)strip(r+t*1.12,.078,.074,white);
  }
  for(let j=0;j<lanes;j++)panel(s*(r+(j+.5)*1.12),s*(l-3-j),1.1,.17,.09,.016,white);
 }
}
export function athletics(k,c){
 const {kind,w,d,color,east}=c,{box,label,rod}=k;
 if(kind==='track'){track(k,false);grandstand(k,c);return;}
 const oval=kind==='indoorTrack',metal=east?0x17366b:0xe1e4d9;
 if(oval){track(k,true);fieldHouse(k,c);}
 else{
  courtside(k,c);
  box(0,0,.01,w-1,d-1,.015,0xcf9d64);
  for(let i=-24;i<=24;i++)box(0,i,.026,w-1,.025,.005,0xb27d54);
  for(const s of sides){
   box(s*9,0,.03,1.45,32,.012,color);
   for(let i=0;i<7;i++)for(const v of [-10,10]){
    const x=s*(12+i),h=.5+i*.6;
    for(let j=-6;j<=6;j++)box(x,v+j*.74,h,.66,.69,.14,
     east&&Math.abs(j-i)%5>1?sun:color);
   }
   for(let j=-3;j<=3;j++)if(j){
    const z=j*6;
    box(s*(w/2-.6),z,7,.24,4.3,5,color);
    label(s*(w/2-.75),z,10,4.2,1.06,east?'EAST HAVEN':'HILLHOUSE',color,-s*pi/2,east?sun:white);
    label(s*(w/2-.75),z,8.8,4.2,.8,['TRACK','BASKETBALL','FOOTBALL'][Math.abs(j)-1],color,-s*pi/2);
   }
  }
 }
 for(const s of sides){
  box(0,s*(d/2-.56),6,w-.6,.32,.62,color);
  label(0,s*(d/2-.76),8,18,2.64,c.title.toUpperCase(),color,s===1?pi:0,east?sun:white);
 }
 for(let i=-d/2+3;i<d/2;i+=7){
  for(const h of [12.8,15.2])box(0,i,h,w-.5,.24,.21,metal);
  for(let x=-w/2;x<w/2-3;x+=5){
   rod(x,i,12.9,x+2.5,i,15.3,.116,metal);
   rod(x+2.5,i,15.3,x+5,i,12.9,.116,metal);
   box(x+2.5,i,12.54,1.85,.94,.2,white);
  }
 }
 if(oval)for(let i=0;i<80;i++){
  const a=pi*i/40,b=pi*(i+1)/40;
  rod(45*Math.cos(a),22*Math.sin(a),11.8,45*Math.cos(b),22*Math.sin(b),11.8,.26,iron);
  if(i%4===0)rod(45*Math.cos(a),22*Math.sin(a),11.8,45*Math.cos(a),22*Math.sin(a),15.6,.07,steel);
 }
}

function fieldHouse(k,c){
 const {box,label,rod}=k;
 // A six-lane sprint straight and two distinct field-event areas within the oval.
 box(0,0,.057,74,9,.019,0x296e55);
 for(let i=-3;i<=3;i++)box(0,i*1.4,.082,73.92,.078,.014,white);
 for(const t of sides){
  box(t*30,0,.099,.13,8.52,.017,white);
  for(let i=0;i<6;i++){
   const z=i*1.4-3.5;
   box(t*30.8,z,.085,.92,.09,.071,steel);
   for(const s of sides)box(t*30.8+s*.26,z+s*.19,.098,.17,.29,.18,iron);
  }
  for(let j=0;j<6;j++){
   const x=j*9.14-22.85,z=t*3.5;
   for(const s of sides){
    box(x,z+s*.5,.08,.75,.084,.09,steel);
    rod(x,z+s*.5,.13,x,z+s*.5,.91,.043,c.color);
   }
   box(x,z,.88,.09,1.16,.13,white);
   for(const s of sides)box(x,z+s*.31,.88,.094,.17,.13,red);
  }
  const x=t*21,z=t*13;
  box(x,z,.05,7.2,5.36,1.09,c.color);
  for(let i=0;i<4;i++)box(x+i*1.8-2.7,z,1.14,1.76,5.29,.23,0x467cc4);
  for(const s of sides){
   box(x+s*2.8,z-t*2.73,0,.14,.14,3.4,steel);
   for(let j=0;j<5;j++)box(x+s*2.8,z-t*2.73,1.6+j*.33,.16,.19,.09,white);
  }
  rod(x-2.96,z-t*2.73,2.4,x+2.96,z-t*2.73,2.4,.055,sun);
  label(x,z-t*2.73,.71,5.9,.71,'HILLHOUSE',c.color,t>0?pi:0);
  for(const s of sides){
   for(let j=0;j<5;j++){
    const x=s*(50+j*1.1);
    box(x,t*9,.02,1.1,15,.48+j*.47,steel);
    box(x,t*9,.5+j*.47,1,15,.09,j%2?white:c.color);
   }
   for(let j=0;j<5;j++){
    const x=s*(10+j*11);
    box(x,t*31.31,6.8,7,.26,4.48,c.color);
    label(x,t*31.11,9.16,6.54,1.62,['SPRINTS','RELAYS','JUMPS','DISTANCE','HURDLES'][j],c.color,t>0?pi:0);
    for(const h of [7.13,10.82])box(x,t*31.12,h,7,.14,.11,white);
   }
  }
 }
}
function courtside(k,c){
 const {box,rod,oval,label}=k,accent=c.east?sun:white;
 for(const s of sides){
  box(s*20.7,0,7.46,.35,7.81,3.76,iron);
  for(const t of sides){
   const z=t*17;
   for(let i=0;i<6;i++){
    const x=s*(11.9+i*1.1),y=.48+i*.62;
    box(x,z,0,1.1,2,y,steel);
    box(x,z,y,1.08,1.96,.076,accent);
    rod(x,z+t*.9,y,x,z+t*.9,y+1,.05,iron);
   }
   rod(11.9*s,z+t*.9,1.48,17.39*s,z+t*.9,4.6,.082,iron);
   rod(18.4*s,5.1*t,5.58,18.4*s,15*t,5.58,.083,iron);
   for(let i=5;i<16;i+=2)rod(18.4*s,i*t,4.12,18.4*s,i*t,5.59,.059,iron);
   for(let i=0;i<9;i++){
    const x=s*(6.37+i*1.61);
    box(x,t*25.39,.04,1.55,.32,2.63,c.color);
    box(x,t*25.19,2.27,1.56,.1,.13,accent);
   }
   // Fold-out sideline chairs and a two-tier ball rack.
   for(let i=0;i<7;i++){
    const v=t*(6+i*1.27),u=s*10.92;
    box(u,v,.51,.64,.75,.13,c.color);box(u+s*.31,v,.68,.13,.72,.58,c.color);
    for(const a of sides)rod(u-.29,v+a*.31,.04,u+.29,v+a*.31,.58,.041,iron);
   }
   for(const h of [.31,.96]){
    for(const a of sides)rod(10.72*s+a*.22,z-1.1,h,10.72*s+a*.22,z+1.1,h,.044,iron);
    for(let i=-1;i<=1;i++)oval(10.72*s,z+i*.65,h+.22,.58,.58,.58,0xe0692e);
   }
   for(const a of sides)rod(10.72*s,z+a*1.11,.03,10.72*s,z+a*1.11,1.16,.057,steel);
  }
  box(10.72*s,0,.04,.94,5.42,.92,iron);
  label(10.21*s,0,.57,5.31,.83,c.east?'YELLOWJACKETS':'ACADEMICS',c.color,-s*pi/2,accent);
  for(const t of sides)box(10.72*s,1.61*t,.96,.61,.87,.39,steel);
 }
}
function grandstand(k,c){
 const {box,rod,label}=k;
 for(const t of sides)for(const s of sides){
  const z=t*18;
  for(const a of sides){
   for(let j=0;j<7;j++){
    const v=z+a*14.38,u=s*(42+j);
    rod(u,v,.51+j*.48,u,v,1.64+j*.48,.066,iron);
    if(j<6)rod(u,v,1.64+j*.48,u+s,v,2.12+j*.48,.071,iron);
   }
  }
  for(let j=-7;j<=7;j++)rod(48.4*s,z+j*2,3.36,48.4*s,z+j*2,4.52,.063,iron);
  rod(48.4*s,z-14,4.52,48.4*s,z+14,4.52,.074,iron);
  box(48.4*s,z,4.59,1.47,12.66,.19,c.color);
  label(47.64*s,z,4.15,12.62,1.04,c.east?'EAST HAVEN   •   YELLOWJACKETS':'HILLHOUSE   •   BOWEN FIELD',
    c.color,-s*pi/2,c.east?sun:white);
  for(let j=0;j<7;j++)box(42*s,z+j*2-6,.63,.87,1.81,.22,j%2?c.color:white);
 }
}
