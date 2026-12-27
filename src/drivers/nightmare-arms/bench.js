// The paints and the workbench the Nightmares' weapons are made with.
import {arc as sweepArc,hoop as faceHoop,round,shaft as rod} from '../midway.js';
export {round};
export const dark=0x1b1720,iron=0x4b4650,steel=0x9a9ca6,brass=0xa87b30,gold=0xd9a842,cream=0xeadcbc,bone=0xdccba6;
export const red=0x8e2b2c,rust=0x6b4634,wood=0x7a4d2f,navy=0x34406b,rope=0xb39c76,fire=0xff9a2a,amber=0xf0a020;
export const teal=0x35c4bc,green=0x38c95c,blue=0x5cc0ff,ruby=0xd0263c,glass=0xcfe2dc,plum=0x5d3472,mould=0x2e7a78;
export const TURN=Math.PI*2,Q=Math.PI/2;

/** Pens plus the shapes nearly every weapon needs. */
export function bench(o,r,c,t){
  const k={o,r,c,t};
  k.shaft=(color,z0,z1,w,y=0)=>rod(c,color,z0,z1,w,y);
  k.collar=(color,z,w,y=0,long=.03)=>rod(c,color,z-long/2,z+long/2,w,y);
  k.hoop=(color,y,z,R,w,n)=>faceHoop(c,color,y,z,R,w,n);
  k.arc=(color,y,z,R,a,b,n,thick,x,flat)=>sweepArc(c,color,y,z,R,a,b,n,typeof thick==='number'?()=>thick:thick,x,flat);
  k.ring=(color,y,z,R,w,x=0,n=16)=>k.arc(color,y,z,R,0,TURN,n,w,x,1);
  /** Any solid laid from one point to another; a cone's tip is at the second. */
  k.span=(pen,color,a,b,w,d=w)=>{
    const v=b.map((n,i)=>n-a[i]),long=Math.hypot(...v)||1e-6;
    pen(color,...a.map((n,i)=>n+v[i]/2),w,long,d,-Math.asin(Math.max(-1,Math.min(1,v[0]/long))),Math.atan2(v[2],v[1]));
  };
  k.line=(color,points,w)=>points.slice(1).forEach((p,i)=>k.span(c,color,points[i],p,w));
  k.spike=(color,a,b,w,d)=>k.span(t,color,a,b,w,d);
  k.chain=(color,points,w)=>points.slice(1).forEach((p,i)=>k.span(r,color,points[i],p,i%2?w:w*.4,i%2?w*.4:w));
  k.grip=()=>{r(dark,0,-.05,.05,.075,.2,.09,0,-.25);c(brass,0,-.15,.03,.1,.03,.11,0,-.25);};
  k.dial=(x,y,z,R)=>{
    c(brass,x,y,z,R*2,.03,R*2,Q);
    const out=x+Math.sign(x)*.012;
    c(cream,out,y,z,R*1.6,.016,R*1.6,Q);
    r(ruby,out+Math.sign(x)*.009,y+R*.2,z+R*.15,.006,R*.9,.012,0,.7);
  };
  k.wheel=(color,x,y,z,R,n=6)=>{
    k.ring(color,y,z,R,R*.26,x,14);
    for(let i=0;i<n/2;i++)c(color,x,y,z,R*.13,R*1.9,R*.13,0,i*Math.PI/(n/2));
    c(brass,x,y,z,R*.5,R*.5,R*.5,Q);
  };
  k.daisy=(x,y,z,R,face=1)=>{
    round(9,a=>o(cream,x+R*.62*Math.sin(a),y+R*.62*Math.cos(a),z,R*.38,R*.72,R*.2,-a));
    o(gold,x,y,z+R*.12*face,R*.56,R*.56,R*.4);
  };
  return k;
}
