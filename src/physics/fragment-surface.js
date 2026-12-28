import {Box3,Matrix4,Quaternion,Ray,Triangle,Vector3} from 'three';
import {Box,Vec3} from '../vendor/cannon-es/cannon-es.js';

// The box only supplies inertia, broad-phase bounds and Cannon dispatch.
// The second stage tests the complete, unquantized fragment triangle list.
const axes=['x','y','z'],unit=new Vector3(1,1,1);
// Split by triangle centers rather than buffer order. Separate large
// spanning faces from local detail so they cannot inflate both subtrees.
function build(coords,ids){
  const box=new Box3(),centers=new Box3(),p=new Vector3();
  for(const i of ids){
    for(let j=i;j<i+9;j+=3)box.expandByPoint(p.fromArray(coords,j));
    centers.expandByPoint(p.set(coords[i]+coords[i+3]+coords[i+6],
      coords[i+1]+coords[i+4]+coords[i+7],coords[i+2]+coords[i+5]+coords[i+8]));
  }
  const span=box.getSize(p),extent=span.lengthSq();
  if(ids.length<=4)return {box,ids,extent};
  centers.getSize(p);
  const k=p.x>=p.y&&p.x>=p.z?0:p.y>=p.z?1:2;
  const mid=(centers.min[axes[k]]+centers.max[axes[k]])*.5;
  let left=[],right=[];
  const value=i=>coords[i+k]+coords[i+3+k]+coords[i+6+k];
  for(const i of ids)(value(i)<mid?left:right).push(i);
  if(Math.min(left.length,right.length)<ids.length*.08){
    ids.sort((a,b)=>value(a)-value(b));
    left=ids.slice(0,ids.length>>1);right=ids.slice(ids.length>>1);
  }
  return {box,extent,left:build(coords,left),right:build(coords,right)};
}

export function surfaceShape(coords){
  const root=build(coords,Array.from({length:coords.length/9},(_,i)=>9*i));
  const h=root.box.getSize(new Vector3()).multiplyScalar(.5);
  const shape=new Box(new Vec3(h.x,h.y,h.z)).convexPolyhedronRepresentation;
  shape.surface={coords,root};
  return shape;
}

function triangle(t,coords,i){
  t.a.fromArray(coords,i);t.b.fromArray(coords,i+3);t.c.fromArray(coords,i+6);
}
function pose(p,q){
  return new Matrix4().compose(p,new Quaternion(q.x,q.y,q.z,q.w),unit);
}
function mapTriangle(t,m){
  t.a.applyMatrix4(m);t.b.applyMatrix4(m);t.c.applyMatrix4(m);
}
let pair=0;
const tri=new Triangle(),face=new Triangle(),normal=new Vector3();
const point=new Vector3(),ray=new Ray(),center=new Vector3(),half=new Vector3();
function againstBox(t,box,accept){
  if(!box.intersectsTriangle(t))return false;
  // Find the least translation along a face normal or a box axis.
  const {a,b,c}=t;
  t.getNormal(normal);
  if(normal.lengthSq()<.9)return false;
  if(normal.dot(a)<0)normal.negate();
  const h=box.max;
  let depth=Math.abs(normal.x)*h.x+Math.abs(normal.y)*h.y+Math.abs(normal.z)*h.z-normal.dot(a);
  let near=null,sign=1;
  for(const k of axes){
    const pos=h[k]-Math.min(a[k],b[k],c[k]),neg=h[k]+Math.max(a[k],b[k],c[k]);
    if(Math.min(pos,neg)<depth){
      depth=Math.min(pos,neg);near=k;sign=pos<neg?1:-1;
    }
  }
  if(near){normal.set(0,0,0);normal[near]=sign;}
  t.closestPointToPoint(center,point);
  point.clamp(box.min,box.max);
  return accept(point,normal,depth);
}

// Intersect both sets of finite edges. A pair of overlapping node bounds
// alone can never create a solver equation in a recess or hollow center.
function edges(a,b,flip,accept){
  const v=[a.a,a.b,a.c];
  b.getNormal(normal);
  if(normal.lengthSq()<.9)return false;
  for(let i=0;i<3;i++){
    ray.origin.copy(v[i]);ray.direction.subVectors(v[(i+1)%3],v[i]);
    const len=ray.direction.lengthSq();
    if(!ray.intersectTriangle(b.a,b.b,b.c,false,point)||ray.origin.distanceToSquared(point)>len+1e-10)continue;
    const da=normal.dot(v[i])-normal.dot(point),db=normal.dot(v[(i+1)%3])-normal.dot(point);
    if(flip)normal.negate();
    return accept(point,normal,Math.min(Math.abs(da),Math.abs(db)));
  }
  return false;
}

function contacts(a,b,transform,accept){
  const revision=++pair;
  function visit(u,v){
    if(u.stamp!==revision){
      u.stamp=revision;
      (u.bounds??=new Box3()).copy(u.box).applyMatrix4(transform);
    }
    if(!u.bounds.intersectsBox(v.box))return false;
    if(!u.ids&&(!b.coords||v.ids||u.extent>=v.extent))return visit(u.left,v)||visit(u.right,v);
    if(b.coords&&!v.ids)return visit(u,v.left)||visit(u,v.right);
    for(const i of u.ids){
      triangle(tri,a.coords,i);mapTriangle(tri,transform);
      if(!b.coords){
        if(againstBox(tri,v.box,accept))return true;
        continue;
      }
      if(!v.box.intersectsTriangle(tri))continue;
      for(const j of v.ids){
        triangle(face,b.coords,j);
        if(edges(tri,face,false,accept)||edges(face,tri,true,accept))return true;
      }
    }
    return false;
  }
  return visit(a.root,b.root);
}

export function installSurfaceContacts(sim){
  const narrow=sim?.narrowphase;
  if(!narrow||narrow.surfaceContacts)return;
  narrow.surfaceContacts=true;
  const original=narrow.convexConvex;
  narrow.convexConvex=function(si,sj,xi,xj,qi,qj,bi,bj,ri,rj,justTest){
    if(!si.surface&&!sj.surface)return original.apply(this,arguments);
    if(!si.surface)return this.convexConvex(sj,si,xj,xi,qj,qi,bj,bi,rj,ri,justTest);
    const frame=pose(xj,qj),matrix=frame.clone().invert().multiply(pose(xi,qi));
    let other=sj.surface;
    if(!other){
      if(!rj?.halfExtents)return original.apply(this,arguments);
      half.copy(rj.halfExtents);
      other={root:{box:new Box3(half.clone().negate(),half)}};
    }
    const hits=[];
    const test=contacts(si.surface,other,matrix,(p,n,d)=>{
      if(justTest)return true;
      if(!Number.isFinite(d)||d< -1e-6)return false;
      const old=hits.find(h=>h.p.distanceToSquared(p)<.0025);
      if(old){
        if(d>old.d){old.p.copy(p);old.n.copy(n);old.d=d;}
      }else hits.push({p:p.clone(),n:n.clone(),d});
      return hits.length>=4;
    });
    if(justTest)return test;
    for(const h of hits){
      const c=this.createContactEquation(bi,bj,si,sj,si,rj?.halfExtents?rj:sj);
      h.p.applyMatrix4(frame);h.n.transformDirection(frame);
      c.ni.copy(h.n).negate(c.ni);
      c.ri.copy(h.p).vsub(bi.position,c.ri);
      h.p.addScaledVector(h.n,Math.min(.12,Math.max(0,h.d)));
      c.rj.copy(h.p).vsub(bj.position,c.rj);
      this.result.push(c);
      this.createFrictionEquationsFromContact(c,this.frictionResult);
    }
    return hits.length>0;
  };
}
