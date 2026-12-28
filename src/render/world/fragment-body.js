import {Box3,Vector3} from 'three';
import {surfaceShape,installSurfaceContacts} from '../../physics/fragment-surface.js';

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
    const bounds=new Box3();
    for(const i of ids)bounds.expandByPoint(point(i));
    const center=bounds.getCenter(new Vector3()),q=bounds.getSize(new Vector3());
    if(Math.min(q.x,q.y,q.z)<.0001)return;
    const local=p=>q.subVectors(p,center);
    const coords=new Float32Array(3*ids.length);
    for(let i=0;i<ids.length;i++)local(point(ids[i])).toArray(coords,3*i);
    const body=piece.body;
    installSurfaceContacts(body.world);
    const shape=surfaceShape(coords);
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
    if(owner)world.debris.replaceBurst?.(piece);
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

// The forge draws trim, lamps and body paint in overlapping mesh layers.
// They share a cut volume. Assemble the layers before creating its body,
// otherwise the solver spends every substep expelling paint from steel.
export function armorFragments(world,owner){
  const emit=fragmentSink(world,owner);
  if(!emit)return null;
  const groups=new Map();
  function collect(ids,point,mesh,cut,color,original){
    if(!groups.has(cut))groups.set(cut,{points:[],rgb:[],ids:[]});
    const group=groups.get(cut);
    for(let i=0;i<ids.length;i++){
      group.ids.push(group.points.length);
      group.points.push(point(ids[i]));
      for(let k=0;k<3;k++)group.rgb.push(color&&i<original?color(ids[i],k):.16+.025*k);
    }
  }
  collect.finish=()=>{
    for(const [cut,g] of groups)emit(g.ids,i=>g.points[i],null,cut,(i,k)=>g.rgb[i*3+k],g.ids.length);
  };
  return collect;
}
