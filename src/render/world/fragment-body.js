import {Vector3} from 'three';
import {ConvexHull} from 'three/addons/math/ConvexHull.js';
import {ConvexPolyhedron,Vec3} from '../../vendor/cannon-es/cannon-es.js';

// Freeze the removed triangles in their impact pose. Reuse a physics body
// from this impact so streaming a chunk back in never respawns its debris.
export function fragmentSink(world,owner){
  const pieces=world?.debris?.pieces;
  if(!pieces?.length)return null;
  return (ids,point,mesh,cut,color,original)=>{
    const y=(cut.y0+cut.y1)/2;
    const piece=pieces.find(p=>!p.fragment&&p.age<.45&&p.origin&&p.origin.owner===owner&&
      Math.hypot(p.origin.x-cut.x,p.origin.y-y,p.origin.z-cut.z)<Math.max(.8,cut.hx,cut.hz));
    if(!piece||ids.length<12)return;
    const vertices=new Map();
    for(const i of ids){
      const p=point(i);
      vertices.set(Math.round(p.x*1e5)+','+Math.round(p.y*1e5)+','+Math.round(p.z*1e5),p);
    }
    const points=[...vertices.values()];
    if(points.length<4)return;
    // Reject flat decals and nearly collinear input before QuickHull.
    const a=points[0],b=new Vector3(),normal=new Vector3(),q=new Vector3();
    for(const p of points)if(p.distanceToSquared(a)>b.lengthSq())b.subVectors(p,a);
    for(const p of points){
      q.subVectors(p,a).cross(b);
      if(q.lengthSq()>normal.lengthSq())normal.copy(q);
    }
    normal.normalize();
    if(!points.some(p=>Math.abs(q.subVectors(p,a).dot(normal))>.0001))return;
    // Bound the separating-axis work on dense castings. Retain all visible
    // triangles regardless of the number of physical support vertices.
    let support=points;
    if(points.length>48){
      const extreme=new Set();
      for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
        if(!x&&!y&&!z)continue;
        q.set(x,y,z);
        let best=a;
        for(const v of points)if(v.dot(q)>best.dot(q))best=v;
        extreme.add(best);
      }
      support=[...extreme];
      if(support.length<4)return;
    }
    const hull=new ConvexHull().setFromPoints(support),map=new Map(),faces=[];
    const center=new Vector3();
    for(const f of hull.faces){
      const face=[];
      let e=f.edge;
      do{
        const p=e.head().point;
        if(!map.has(p)){map.set(p,map.size);center.add(p);}
        face.push(map.get(p));e=e.next;
      }while(e!==f.edge);
      faces.push(face);
    }
    if(map.size<4)return;
    center.multiplyScalar(1/map.size);
    const local=p=>q.subVectors(p,center);
    const verts=Array.from(map.keys(),p=>new Vec3().copy(local(p)));
    const shape=new ConvexPolyhedron({vertices:verts,faces});
    const coords=new Float32Array(3*ids.length);
    for(let i=0;i<ids.length;i++)local(point(ids[i])).toArray(coords,3*i);
    const body=piece.body;
    body.removeShape(body.shapes[0]);
    body.quaternion.set(0,0,0,1);
    body.position.copy(center);
    body.addShape(shape);
    body.aabbNeedsUpdate=true;
    if(color){
      const rgb=new Float32Array(coords.length);
      for(let i=0;i<ids.length;i++)for(let k=0;k<3;k++){
        rgb[3*i+k]=i<original?color(ids[i],k):.16+.025*k;
      }
      piece.rgb=rgb;
    }
    piece.fragment=coords;
  };
}

// Cabins, rail cars and lift leaves store damage in their own frame.
// Detach the triangles using the complete moving parent chain exactly once.
export function localFragmentSink(world){
  const emit=fragmentSink(world);
  if(!emit)return null;
  return (ids,read,mesh,q,color,original)=>{
    mesh.updateWorldMatrix(true,false);
    const at=new Vector3(q.x,(q.y0+q.y1)/2,q.z).applyMatrix4(mesh.matrixWorld);
    const points=new Map();
    const transform=i=>{
      if(!points.has(i))points.set(i,read(i).clone().applyMatrix4(mesh.matrixWorld));
      return points.get(i);
    };
    emit(ids,transform,mesh,{...q,x:at.x,z:at.z,y0:at.y,y1:at.y},color,original);
  };
}
