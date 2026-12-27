import {Vector3} from 'three';

// Minimum distance from a finite swept sphere axis to a triangle. The
// minimum is a face crossing, an endpoint, or a pair of closest edge points.
export function capsuleTest(){
  const axis=new Vector3(),edge=new Vector3(),offset=new Vector3(),point=new Vector3();
  const normal=new Vector3(),p=new Vector3(),q=new Vector3();
  let length2;
  function set(a,b){
    p.copy(a);q.copy(b);axis.subVectors(q,p);length2=axis.lengthSq();
  }
  const unit=v=>Math.max(0,Math.min(1,v));
  function closest(tri,out){
    tri.closestPointToPoint(p,out);
    let best=out.distanceToSquared(p);
    if(!length2||!best)return best;
    tri.closestPointToPoint(q,point);
    const end=point.distanceToSquared(q);
    if(end<best){best=end;out.copy(point);}
    tri.getNormal(normal);
    const den=axis.dot(normal);
    if(den){
      const t=offset.subVectors(tri.a,p).dot(normal)/den;
      if(t>=0&&t<=1){
        point.copy(p).addScaledVector(axis,t);
        if(tri.containsPoint(point)){out.copy(point);return 0;}
      }
    }
    function test(a,b){
      edge.subVectors(b,a);
      const e=edge.lengthSq();
      if(!e)return;
      offset.subVectors(p,a);
      const c=axis.dot(edge),d=axis.dot(offset),f=edge.dot(offset);
      const det=length2*e-c*c;
      let t=det>0?unit((c*f-d*e)/det):0;
      const u=unit((f+c*t)/e);
      t=unit((c*u-d)/length2);
      const dist=offset.addScaledVector(axis,t).addScaledVector(edge,-u).lengthSq();
      if(dist<best){best=dist;out.copy(a).addScaledVector(edge,u);}
    }
    test(tri.a,tri.b);test(tri.b,tri.c);test(tri.c,tri.a);
    return best;
  }
  return {set,closest};
}
