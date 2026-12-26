// Center Church on the Green: four-column portico and pediment visible in the HABS exterior photograph.
// Proportions are image-derived, anchored to CT's measured footprint and roof profile, not measured elevations.
import { roofHeight } from '../../physics/roof-profile.js';
const FRONT_ID=1216457;
export function isCenterFront(s,a,b){
  return s.id===FRONT_ID&&Math.hypot(a[0]+968.7,a[1]-82.764)<.03&&
    Math.hypot(b[0]+977.246,b[1]-98.411)<.03;
}
export function centerChurchFront(q,a,b,lo,hi,profile){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const nx=dz/length,nz=-dx/length,stone=0xe1dcca,brick=0x965a45,dark=0x393f44;
  const height=hi-lo,plinth=lo+.65,beam=lo+height*.84;
  const at=(u,y,d=0)=>[a[0]+dx*u+nx*d,y,a[1]+dz*u+nz*d];
  const panel=(u,v,y0,y1,d,color)=>q.quad([at(u,y0,d),at(v,y0,d),at(v,y1,d),at(u,y1,d)],color);
  const box=(u,v,y0,y1,d0,d1,color)=>{
    panel(u,v,y0,y1,d1,color);panel(u,v,y0,y1,d0,color);
    q.quad([at(u,y0,d0),at(u,y0,d1),at(u,y1,d1),at(u,y1,d0)],color);
    q.quad([at(v,y0,d1),at(v,y0,d0),at(v,y1,d0),at(v,y1,d1)],color);
    q.quad([at(u,y1,d0),at(v,y1,d0),at(v,y1,d1),at(u,y1,d1)],color);
  };
  // Recessed brick wall, three arched openings and central doorway under the portico.
  panel(0,1,lo,hi,-2.75,brick);
  for(const u of [.18,.5,.82]){
    const w=u===.5?.075:.056,y0=u===.5?plinth:lo+height*.24,y1=lo+height*.61;
    panel(u-w,u+w,y0,y1,-2.74,stone);panel(u-w*.78,u+w*.78,y0+.16,y1-.14,-2.72,dark);
    const cap=length*w;
    for(let i=0;i<16;i++){
      const point=(t,r,d)=>at(u+w*r*Math.cos(t),y1+cap*r*Math.sin(t),d);
      const t=i*Math.PI/16,v=(i+1)*Math.PI/16;
      q.quad([point(t,1,-2.73),point(v,1,-2.73),point(v,.78,-2.73),point(t,.78,-2.73)],stone);
      q.quad([at(u,y1,-2.71),point(t,.78,-2.71),point(v,.78,-2.71),point(v,.78,-2.71)],dark);
    }
    panel(u-.003,u+.003,y0+.2,y1,-2.69,stone);
  }
  box(0,1,lo,plinth,-2.75,0,0xb6b2a6);
  // Four tapered round columns with molded bases and capitals, as opposed to painted wall pilasters.
  for(const u of [.075,.358,.642,.925]){
    const radius=.51,levels=[[plinth,.65],[plinth+.22,.65],[plinth+.36,.55],
      [beam-.52,.42],[beam-.3,.61],[beam,.61]];
    const pt=(r,y,t)=>at(u+Math.cos(t)*r/length,y,-.48+Math.sin(t)*r);
    for(let j=1;j<levels.length;j++)for(let i=0;i<16;i++){
      const [y0,r0]=levels[j-1],[y1,r1]=levels[j],t=i*Math.PI/8,v=(i+1)*Math.PI/8;
      q.quad([pt(r0,y0,t),pt(r0,y0,v),pt(r1,y1,v),pt(r1,y1,t)],stone);
    }
    box(u-.043,u+.043,beam-.12,beam+.13,-1.17,.2,stone);
  }
  box(-.015,1.015,beam,beam+.6,-2.8,.2,stone);
  box(-.025,1.025,beam+.6,beam+.87,-2.8,.27,0xf0e9d9);
  const bottom=beam+.87,peak=bottom+3.15;
  // The classical portico pediment is lower than the nave gable visible behind it.
  if(profile){
    const topAt=u=>{const [x,,z]=at(u,0,-.06);return at(u,roofHeight(profile,x,z),-.06);};
    for(let i=0;i<20;i++)q.quad([at(i/20,hi,-.06),at((i+1)/20,hi,-.06),
      topAt((i+1)/20),topAt(i/20)],brick);
  }
  const A=at(-.025,bottom,.28),B=at(1.025,bottom,.28),C=at(.5,peak,.28);
  q.quad([A,B,C,C],stone);
  for(const [u,v] of [[-.025,.5],[.5,1.025]]){
    const y0=u===.5?peak:bottom,y1=v===.5?peak:bottom;
    q.quad([at(u,y0-.25,.3),at(v,y1-.25,.3),at(v,y1+.05,.3),at(u,y0+.05,.3)],0xf1ecdc);
  }
}
