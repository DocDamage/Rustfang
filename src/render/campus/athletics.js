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
 if(kind==='track')return track(k,false);
 const oval=kind==='indoorTrack',metal=east?0x17366b:0xe1e4d9;
 if(oval)track(k,true);
 else{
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
