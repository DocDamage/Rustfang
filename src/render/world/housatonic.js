import {drawBeam} from '../arena/boxes.js';

// Stations in metres from the west end of the inventory footprint.
// US 1 has two open-spandrel arches west of the leaves and three to the east.
const archStarts=[38.76,69.24,145.74,176.22,206.70];
const stone=0xb1a99a,iron=0x475955,cap=0xd6c8ac;
export function housatonic(q,s,detail){
 const washington=s.way.id==='ct-00327';
 if(s.approach||(!washington&&s.way.id!=='ct-00135'))return;
 const start=s.meters-s.way.deckStart,end=start+s.len;
 const at=(m,d,h)=>s.at((m-start)/s.len,d,h);
 const owns=m=>start<=m&&m<end;
 function block(m,d,h,width,len,height,color){
  const [x,y,z]=at(m,d,h);
  drawBeam(q,{x,z,yaw:s.yaw,y0:y,y1:y+height,hx:width/2,hz:len/2},color,'plain');
 }
 if(!washington){
  // Deep plate girders and transverse diaphragms across each carriageway.
  for(const d of [-.83,-.50,-.17,.17,.50,.83]){
   const offset=s.width*d;
   q.quad([at(start,offset,-.96),at(end,offset,-.96),at(end,offset,-2.75),at(start,offset,-2.75)],0x536363);
   q.quad([at(start,offset-.3,-2.75),at(end,offset-.3,-2.75),at(end,offset+.3,-2.75),
     at(start,offset+.3,-2.75)],0x394648);
  }
  const m=Math.ceil(start/8)*8;
  if(m<end)block(m,0,-2.55,s.width*1.72,.16,1.4,0x657779);
  for(const p of s.supports){
   drawBeam(q,{...p,hx:4.35,hz:1.38,y0:p.y1-2.84,y1:p.y1-1.66},stone,'plain');
   drawBeam(q,{...p,hx:1.25,hz:1.42,y1:p.y1-2.77},0xa49f95,'plain');
  }
  return;
 }
 for(const base of archStarts){
  const lo=Math.max(start,base),hi=Math.min(end,base+30.48);
  if(hi<=lo)continue;
  const shape=m=>((m-base)/15.24-1)**2;
  const top=m=>-1.36-6.35*shape(m);
  for(const i of [-5,-3,-1,1,3,5]){
   const d=i*1.46,w=Math.abs(i)===5?.61:.9144;
   const n=Math.ceil((hi-lo)/1.1);
   for(let j=0;j<n;j++){
    const a=lo+(hi-lo)*j/n,b=lo+(hi-lo)*(j+1)/n;
    const rim=(m,sign,lower)=>at(m,d+sign*w,top(m)-lower*.762*(1+shape(m)));
    for(const side of [-1,1]){
     q.quad([rim(a,side,0),rim(b,side,0),rim(b,side,1),rim(a,side,1)],stone);
    }
    for(const level of [0,1])q.quad([rim(a,-1,level),rim(b,-1,level),rim(b,1,level),rim(a,1,level)],level?0x867f75:cap);
   }
   for(let j=1;j<8;j++){
    const m=base+j*3.81;
    if(owns(m))block(m,d,top(m),w*1.55,.4,-.95-top(m),stone);
   }
  }
 }
 for(const m of [99.72,145.74]){
  if(!owns(m+(m<120?-.25:.25)))continue;
  block(m,0,-15,21,5,14,stone);
  block(m,0,-2.4,23,6.4,1.4,cap);
  const d=-s.width-1.38;
  block(m,d,-1.4,5.45,5.86,1.6,stone);
  block(m,d,.2,4.6,5.1,3.9,0xb39b7c);
  block(m,d,1.68,4.7,5.18,1.84,0x324d56);
  for(const k of [-2,-1,0,1,2])block(m+k*1.22,d,1.65,4.8,.114,1.9,cap);
  for(const k of [-2,-1,0,1,2])block(m,d+k*1.1,1.65,.12,5.24,1.9,cap);
  for(let k=0;k<8;k++)block(m,d,4.1+k*.19,5.65-k*.57,6.1-k*.57,.20,0x3c7772);
 }
 const a=Math.max(start,99.72),b=Math.min(end,145.74);
 if(a<b){
  const depth=m=>-1.72-3.18*((m-122.73)/23.01)**2;
  for(const d of [-8,-3,3,8])q.quad([at(a,d,-.96),at(b,d,-.96),at(b,d,depth(b)),at(a,d,depth(a))],iron);
  for(let j=0;j<10;j++){
   const m=99.72+j*4.602;
   if(owns(m))block(m,0,depth(m),16.5,.23,-1-depth(m),iron);
  }
 }
 if(detail){
  for(let m=Math.ceil(start/2)*2;m<end;m+=2)
   for(const side of [-1,1])block(m,side*(s.width-.28),.93,.32,.32,.22,cap);
 }
}
