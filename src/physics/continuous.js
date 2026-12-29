// Predict intervals of contact between translating oriented boxes or
// individual triangles. Integrate to first overlap, then let Cannon solve
// the impact before advancing through the remainder of the tick.
import {Vec3} from '../vendor/cannon-es/cannon-es.js';
const axes=[new Vec3(1,0,0),new Vec3(0,1,0),new Vec3(0,0,1)];
const cross=new Vec3(),delta=new Vec3();
function box(body){
  const shape=body.shapes[0],h=shape.halfExtents;
  if(!h)return null;
  const edges=axes.map(a=>body.quaternion.vmult(a));
  return {edges,normals:edges,p:body.position,h};
}
function face(body,data,i){
  const p=[];
  for(let j=0;j<9;j+=3){
    const v=new Vec3(data[i+j],data[i+j+1],data[i+j+2]);
    body.quaternion.vmult(v,v);v.vadd(body.position,v);p.push(v);
  }
  const e=[p[1].vsub(p[0]),p[2].vsub(p[1]),p[0].vsub(p[2])];
  return {edges:e,normals:[e[0].cross(e[1])],vertices:p};
}
// Evaluate both endpoints of the separating-axis interval together.
// No temporary arrays or repeated projections in the triangle-pair loop.
const leftRange={lo:0,hi:0},rightRange={lo:0,hi:0};
function project(s,n,out){
  const v=s.vertices;
  if(v){
    const a=n.dot(v[0]),b=n.dot(v[1]),c=n.dot(v[2]);
    out.lo=Math.min(a,b,c);out.hi=Math.max(a,b,c);
  }else{
    const e=s.edges,m=n.dot(s.p);
    const half=Math.abs(n.dot(e[0]))*s.h.x+Math.abs(n.dot(e[1]))*s.h.y+Math.abs(n.dot(e[2]))*s.h.z;
    out.lo=m-half;out.hi=m+half;
  }
}
const reverse=new Vec3(),axis=new Vec3(),winning=new Vec3();
function impact(a,b,velocity,limit){
  let lo=0,hi=limit;
  function overlap(n){
    if(n.lengthSquared()<1e-19)return true;
    n.negate(reverse);
    project(a,n,leftRange);project(b,n,rightRange);
    const max=rightRange.hi-leftRange.lo,min=rightRange.lo-leftRange.hi;
    const speed=n.dot(velocity);
    if(Math.abs(speed)<1e-12)return min<=0&&max>=0;
    const t=min/speed,u=max/speed;
    if(Math.min(t,u)>lo){
      lo=Math.min(t,u);
      axis.copy(speed>0?n:reverse);
    }
    hi=Math.min(hi,Math.max(t,u));
    return lo<=hi;
  }
  for(const n of a.normals)if(!overlap(n))return limit;
  for(const n of b.normals)if(!overlap(n))return limit;
  for(const i of a.edges)for(const j of b.edges){
    i.cross(j,cross);
    if(!overlap(cross))return limit;
  }
  if(lo<=1e-7||hi<=lo)return limit;
  winning.copy(axis);winning.normalize();
  return lo;
}

function first(a,b,dt){
  const sa=a.shapes[0].surface,sb=b.shapes[0].surface;
  if(!sa&&sb){
    const time=first(b,a,dt);
    winning.negate(winning);
    return time;
  }
  a.velocity.vsub(b.velocity,delta);
  if(delta.lengthSquared()<1e-12)return dt;
  if(!sa)return impact(box(a),box(b),delta,dt);
  const other=sb?null:box(b);
  // Project the swept local BVH bounds into the other body's frame.
  // Thin walls and decks have very large enclosing spheres. Tight bounds
  // reject most node pairs before constructing any triangle edges.
  const inv=b.quaternion.conjugate(),rotation=inv.mult(a.quaternion);
  const basis=axes.map(axis=>rotation.vmult(axis));
  const translation=inv.vmult(a.position.vsub(b.position));
  const velocity=inv.vmult(delta),center=new Vec3();
  // Cache the absolute rotation once per pair. Unroll the three axes
  // here to avoid dynamic vector property lookups at every BVH node.
  const [X,Y,Z]=basis;
  for(const v of basis)v.set(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z));
  function overlaps(u,v){
    const min=u.box.min,max=u.box.max;
    const hx=(max.x-min.x)*.5,hy=(max.y-min.y)*.5,hz=(max.z-min.z)*.5;
    center.set(min.x+hx,min.y+hy,min.z+hz);
    rotation.vmult(center,center);center.vadd(translation,center);
    let lo=0,hi=dt;
    {
      const e=X.x*hx+Y.x*hy+Z.x*hz+1e-7;
      const low=(v?v.box.min.x:-other.h.x)-center.x-e;
      const high=(v?v.box.max.x:other.h.x)-center.x+e;
      const d=velocity.x;
      if(Math.abs(d)<1e-12){
        if(low>0||high<0)return false;
      }else{
        lo=Math.max(lo,(d>0?low:high)/d);
        hi=Math.min(hi,(d>0?high:low)/d);
        if(lo>hi)return false;
      }
    }
    {
      const e=X.y*hx+Y.y*hy+Z.y*hz+1e-7;
      const low=(v?v.box.min.y:-other.h.y)-center.y-e;
      const high=(v?v.box.max.y:other.h.y)-center.y+e;
      const d=velocity.y;
      if(Math.abs(d)<1e-12){
        if(low>0||high<0)return false;
      }else{
        lo=Math.max(lo,(d>0?low:high)/d);
        hi=Math.min(hi,(d>0?high:low)/d);
        if(lo>hi)return false;
      }
    }
    {
      const e=X.z*hx+Y.z*hy+Z.z*hz+1e-7;
      const low=(v?v.box.min.z:-other.h.z)-center.z-e;
      const high=(v?v.box.max.z:other.h.z)-center.z+e;
      const d=velocity.z;
      if(Math.abs(d)<1e-12){
        if(low>0||high<0)return false;
      }else{
        lo=Math.max(lo,(d>0?low:high)/d);
        hi=Math.min(hi,(d>0?high:low)/d);
        if(lo>hi)return false;
      }
    }
    return true;
  }
  // A triangle can occur in many intersecting leaf pairs. Keep transformed
  // faces for this sweep only, never across physics integration.
  const aa=sb?new Map():null,bb=sb?new Map():null;
  function cached(body,coords,i,store){
    let tri=store.get(i);
    if(!tri){tri=face(body,coords,i);store.set(i,tri);}
    return tri;
  }
  function visit(u,v){
    if(!overlaps(u,v))return;
    if(!u.ids&&(!v||v.ids||v.extent<u.extent)){visit(u.left,v);visit(u.right,v);return;}
    if(v&&!v.ids){visit(u,v.left);visit(u,v.right);return;}
    for(const i of u.ids){
      const tri=v?cached(a,sa.coords,i,aa):face(a,sa.coords,i);
      if(!v)dt=impact(tri,other,delta,dt);
      else for(const j of v.ids)dt=impact(tri,cached(b,sb.coords,j,bb),delta,dt);
    }
  }
  visit(sa.root,sb?.root);
  return dt;
}

function approaching(a,b,dt){
  const p=a.aabb,q=b.aabb;
  for(const k of ['x','y','z']){
    const shift=(a.velocity[k]-b.velocity[k])*dt;
    if(p.upperBound[k]+Math.max(0,shift)<q.lowerBound[k]||
       p.lowerBound[k]+Math.min(0,shift)>q.upperBound[k])return false;
  }
  return true;
}

export function advanceDebris(sim,dt){
  let left=dt;
  const bodies=sim.bodies;
  let pending=null;
  // An off-center first contact may turn a thin shard without eliminating
  // center-of-mass approach. Apply only residual inward momentum after
  // Cannon has solved friction, spin and restitution.
  function separate(){
    const {a,b,n}=pending;
    const closing=n.dot(a.velocity)-n.dot(b.velocity);
    if(closing<=0)return;
    const impulse=closing/(a.invMass+b.invMass);
    a.velocity.addScaledVector(-impulse*a.invMass,n,a.velocity);
    b.velocity.addScaledVector(impulse*b.invMass,n,b.velocity);
  }
  for(let pass=0;left>1e-8;pass++){
    let step=left,next=null;
    const swept=new Set();
    for(const a of bodies){
      if(!a.mass||a.sleepState===2)continue;
      const h=a.shapes[0].halfExtents;
      const span=h?Math.min(h.x,h.y,h.z):.08;
      const travel=a.velocity.length()*left,spin=a.angularVelocity.length()*left;
      if(spin>.3&&left*.3/spin<step){step=left*.3/spin;next=null;}
      if(travel<=span*.8)continue;
      swept.add(a);
      for(const b of bodies){
        if(swept.has(b)||!(a.collisionFilterMask&b.collisionFilterGroup)||
          !(b.collisionFilterMask&a.collisionFilterGroup))continue;
        if(a.aabbNeedsUpdate)a.updateAABB();
        if(b.aabbNeedsUpdate)b.updateAABB();
        if(!approaching(a,b,step))continue;
        const time=first(a,b,step);
        if(time<step){step=Math.min(step,time+.004/delta.length());next={a,b,n:winning.clone()};}
      }
    }
    // Simultaneous contacts are solved in one iteration.
    if(pass>=12||left-step<1e-6)step=left;
    else step=Math.max(step,1e-6);
    if(pending)sim.addEventListener('preStep',separate);
    try{sim.step(step);}finally{if(pending)sim.removeEventListener('preStep',separate);}
    left-=step;pending=next;
  }
}
