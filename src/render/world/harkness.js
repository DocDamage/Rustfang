// Yale, Branford College. The open copper dials sit across paired traceried openings.
// The carillon changes section from a buttressed square to an eight-sided lantern.
import { column,elevation,lead,trim } from './stonework.js';
const sand=0xb6a486,cream=0xe3cfaa,copper=0x69b7a1,bronze=0x36776c;
function dial(q,at,h){
  const pt=(i,r,d)=>at(Math.sin(i*Math.PI/30)*r,h+Math.cos(i*Math.PI/30)*r,d);
  for(let i=0;i<60;i++){
    const strip=(a,b,p,r,d,color)=>q.quad([pt(a,p,d),pt(a,r,d),pt(b,r,d),pt(b,p,d)],color);
    for(const r of [1.62,2.34,2.56])strip(i,i+1,r,r+.095,.56,copper);
    strip(i,i+.13,2.38,2.56,.57,bronze);
    if(i%5===0){
      strip(i-.15,i+.15,.13,1.65,.54,bronze);
      strip(i-.25,i+.25,1.7,2.38,.58,copper);
      strip(i-.87,i+.87,1.7,1.78,.58,copper);
      strip(i-.87,i+.87,2.24,2.33,.58,copper);
    }
    strip(i,i+1,0,.28,.65,cream);
  }
  for(const [k,r] of [[51,1.45],[9,2.16]]){
    q.quad([pt(k-2,.14,.62),pt(k-.63,r*.76,.62),pt(k,r,.62),pt(k+.63,r*.76,.62)],cream);
    q.quad([pt(k-2,.14,.62),pt(k+2,.14,.62),pt(k+.63,r*.76,.62),pt(k-.63,r*.76,.62)],cream);
  }
}
function spire(q,x,z,a,b,r){
  const pillar=(l,h,u,v,c)=>column(q,x,z,r*u,r*v,a+(b-a)*l,a+(b-a)*h,c,8);
  pillar(0,.62,1,.83,sand);
  for(let j=0;j<4;j++)pillar(j*.18,j*.18+.03,1.2,1.12,cream);
  pillar(.62,.66,1.17,.91,trim);pillar(.66,.96,.9,.08,sand);
  pillar(.95,1,.19,.09,cream);
}
export function harkness(q,s){
  const {square,lantern,ledge,cap}=s.carillon;
  for(const [ring,lo,hi,upper] of [[square,s.base,ledge,false],[lantern,ledge,cap,true]]){
    for(let i=1;i<ring.length;i++){
      const A=ring[i-1],B=ring[i];
      const {rect,box,at,tracer,l}=elevation(q,A,B),r=l*.5;
      rect(-r,r,lo,hi,0,sand);
      box(0,r+.23,hi-.81,hi-.45,.39,cream);
      box(0,r+.11,hi-.46,hi,.24,sand);
      if(upper){
        tracer(0,r*.81,lo+.74,hi-.85,.12,2);
        spire(q,...A,lo-1.1,s.roof,.43);
        for(const k of [-1,0,1])box(k*.83,.26,hi,hi+.53,.12,sand,-.14);
      }else{
        const clock=lo+(hi-lo)*.293;
        for(const k of [-1,1]){
          tracer(k*r*.395,r*.397,lo+.57,lo+(hi-lo)*.57,.07,3);
          box(k*r*.88,.44,lo,hi-1.5,.59,trim);
          const [x,,z]=at(k*r*.86,hi,.57);
          spire(q,x,z,hi-12,hi+1.9,.41);
          for(let j=0;j<5;j++)box(k*r*.88,.53,lo+j*4,lo+j*4+.26,.68,cream);
        }
        box(0,r,.58*(hi-lo)+lo,.58*(hi-lo)+lo+.67,.62,cream);
        tracer(0,r*.61,lo+.61*(hi-lo),hi-1.06,.1,3);
        for(let j=-5;j<=5;j++)box(j*.72,.21,lo+.58*(hi-lo)+.69,lo+.58*(hi-lo)+1.7,.31,trim);
        dial(q,at,clock);
        spire(q,...A,lo,hi+3.4,1.04);
      }
      const [x,z]=ring[0],a=[A[0],hi,A[1]],b=[B[0],hi,B[1]],c=[x,hi,z];
      if(i>1&&i<ring.length-1)q.quad([a,c,b,b],sand);
    }
  }
}
