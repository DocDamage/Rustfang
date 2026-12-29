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
