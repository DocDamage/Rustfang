import {Body,Box,Vec3,ConvexPolyhedron} from '../../vendor/cannon-es/cannon-es.js';
import {sections} from './section.js';

// Extrude a convex face in world coordinates. Orient every edge outwards.
// Centre the hull before passing it to the solver to retain metre precision.
export function hull(A,B){
  const a=[],b=[];
  for(let i=0;i<A.length;i++){
    if(A[i].some(v=>!Number.isFinite(v)))return;
    if(a.some(p=>Math.hypot(...p.map((v,j)=>v-A[i][j]))<.001))continue;
    a.push(A[i]);b.push(B[i]);
  }
  const n=a.length;
  if(n<3)return;
  const all=a.concat(b),center=new Vec3();
  for(const p of all)center.vadd(new Vec3(...p),center);
  center.scale(1/all.length,center);
  const vertices=all.map(p=>new Vec3(...p).vsub(center));
  const lower=a.map((_,i)=>i),faces=[lower,lower.map(i=>i+n)];
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    faces.push([i,j,j+n,i+n]);
  }
  let volume=0;
  for(const face of faces){
    const [x,y,z]=face.map(i=>vertices[i]),normal=y.vsub(x).cross(z.vsub(x));
    if(normal.lengthSquared()<1e-13)return;
    if(normal.dot(x)<0)face.reverse();
    for(let j=2;j<face.length;j++){
      const [a,b,c]=[face[0],face[j-1],face[j]].map(i=>vertices[i]);
      volume+=Math.abs(a.dot(b.cross(c)))/6;
    }
  }
  if(volume<1e-7)return;
  return {shape:new ConvexPolyhedron({vertices,faces}),center,volume};
}

export function fixedShape(s){
  const y=(s.maxY+s.minY)*.5;
  if(!s.rings){
    const body=new Body({position:new Vec3(s.cx,s.deckY!=null?s.deckY+s.hz*s.rise-.31:y,s.cz),
      shape:new Box(new Vec3(s.hx,s.deckY!=null?.31:Math.max(.01,s.maxY-y),s.hz))});
    body.quaternion.setFromEuler(s.deckY!=null?-Math.atan(s.rise):0,Math.atan2(s.sin,s.cos),0,'YXZ');
    return body;
  }
  const body=new Body({position:new Vec3(s.cx,y,s.cz)});
  for(const ring of sections(s.rings)){
    const face=h=>ring.map(([x,z])=>[x,h,z]);
    const solid=hull(face(s.minY),face(s.maxY));
    if(solid)body.addShape(solid.shape,solid.center.vsub(body.position));
  }
  return body.shapes.length?body:null;
}

export function plate(ring,y,h,emit,size){
  // Bisect on the longest edge. Shared bases stay attached until their
  // parent floor actually fails. Large complexes use larger fragments.
  function triangle(a,b,c){
    const pts=[a,b,c];
    const distances=pts.map(([x,z],i)=>Math.hypot(x-pts[(i+1)%3][0],z-pts[(i+1)%3][1]));
    const k=distances.indexOf(Math.max(...distances));
    if(distances[k]<=size){
      const side=d=>pts.map(([x,z])=>[x,y+d,z]);
      emit(side(0),side(-h));return;
    }
    const u=pts[k],v=pts[(k+1)%3],w=pts[(k+2)%3];
    const mid=[u[0]*.49+v[0]*.51,u[1]*.49+v[1]*.51];
    triangle(u,mid,w);triangle(mid,v,w);
  }
  for(let j=2;j<ring.length;j++)triangle(ring[0],ring[j-1],ring[j]);
}
