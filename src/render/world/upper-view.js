import {syncCabin} from './grift-show.js';
import { Group,Mesh } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam } from '../arena/boxes.js';

function shapeMesh(s,b,h,color,material){
  const q=createMeshBuilder(),half=(h-b)/2;
  drawBeam(q,{x:0,z:0,hx:s.hx,hz:s.hz,yaw:0,y0:-half,y1:half},color,'plain',2);
  const mesh=new Mesh(q.build(),material);
  mesh.position.set(s.cx,(b+h)/2,s.cz);mesh.rotation.y=Math.atan2(s.sin,s.cos);
  mesh.userData.liftShape=s;
  return mesh;
}
export function upperView(site,material,world){
  const root=new Group(),q=createMeshBuilder();
  for(const box of site.boxes)drawBeam(q,box,box.color,'plain',2);
  root.add(new Mesh(q.build(),material));
  for(const l of site.lifts){
    const moving=new Group();
    moving.add(shapeMesh(l.floor,l.base-.27,l.base,0xb9a46f,material));
    for(const p of l.moving)moving.add(shapeMesh(p.shape,l.base+p.b,l.base+p.h,p.color,material));
    moving.userData.publicLift=l;moving.position.y=l.height-l.base;root.add(moving);
    for(const g of l.gates){
      const obj=shapeMesh(g.shape,g.b,g.h,0xc79143,material);
      obj.userData.publicGate=g;obj.visible=!g.open&&!g.shape.gone;root.add(obj);
    }
  }
  updateUpperView(root,world);
  return root;
}
export function updateUpperView(root,world){
  root.traverse(o=>{
    const l=o.userData.publicLift,g=o.userData.publicGate;
    if(l)o.position.y=l.height-l.base;
    if(g)o.visible=!g.open&&!g.shape.gone;
    if(o.userData.liftShape)syncCabin(o,o.userData.liftShape,world);
  });
}
