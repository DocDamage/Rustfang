import { Group,Mesh } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam } from '../arena/boxes.js';

const spec=s=>({x:s.cx,z:s.cz,hx:s.hx,hz:s.hz,yaw:Math.atan2(s.sin,s.cos),y0:s.minY,y1:s.maxY});
function shapeMesh(shape,color,material){
  const q=createMeshBuilder();drawBeam(q,shape,color,'plain',2);return new Mesh(q.build(),material);
}
export function upperView(site,material){
  const root=new Group(),q=createMeshBuilder();
  for(const box of site.boxes)drawBeam(q,box,box.color,'plain',2);
  root.add(new Mesh(q.build(),material));
  for(const l of site.lifts){
    const moving=new Group();
    moving.add(shapeMesh({...spec(l.floor),y0:l.base-.27,y1:l.base},0xb9a46f,material));
    for(const p of l.moving)moving.add(shapeMesh({...spec(p.shape),y0:l.base+p.b,y1:l.base+p.h},p.color,material));
    moving.userData.publicLift=l;moving.position.y=l.height-l.base;root.add(moving);
    for(const g of l.gates){
      const obj=shapeMesh({...spec(g.shape),y0:g.b,y1:g.h},0xc79143,material);
      obj.userData.publicGate=g;obj.visible=!g.open;root.add(obj);
    }
  }
  return root;
}
export function updateUpperView(root){
  root.traverse(o=>{
    const l=o.userData.publicLift,g=o.userData.publicGate;
    if(l)o.position.y=l.height-l.base;
    if(g)o.visible=!g.open;
  });
}
