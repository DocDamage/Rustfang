import {sample} from './routes.js';
// A CTDOT deck already carries this street. Never lay a second bridge on top of it.
export function bridged(p,line){
 const q=sample(line,line.len/2);
 return p.interstate.query(q.x,q.z)?.some(s=>!s.way.kind&&!s.approach&&Math.abs(q.dx*s.u+q.dz*s.v)>.94&&
  Math.abs((q.x-s.x)*s.v-(q.z-s.z)*s.u)<4&&Math.abs((q.x-s.x)*s.u+(q.z-s.z)*s.v)<s.len*.5+1);
}
// Identify the carriageway at multilayer junctions by tangent, lateral distance and previous height.
export function deckAt(p,x,z,dx,dz,previous){
 let best=null,cost=Infinity;
 for(const s of p.interstate?.query(x,z)??[]){
  if(s.way.kind||s.ruin?.down||s.leaf?.angle>0)continue;
  const u=x-s.x,v=z-s.z,across=u*s.v-v*s.u,t=u*s.u+v*s.v;
  const gap=Math.max(0,Math.abs(t)-s.len/2),dir=Math.abs(dx*s.u+dz*s.v);
  if(s.routeIndex!=null&&(gap>.15||Math.abs(across)>s.width||dir<.92||s.h<p.colliders.land.heightAt(x,z)-.2))continue;
  if(gap>3||Math.abs(across)>s.width+1.5||dir<.65)continue;
  const y=s.h+t*(s.b[2]-s.a[2])/s.len;
  const value=(s.approach?2:0)+gap*2+Math.abs(across)*.25+(1-dir)*25+(previous==null?
    0:Math.min(6,Math.abs(y-previous)));
  if(value<cost){cost=value;best={s,y,across};}
 }
 return best;
}
