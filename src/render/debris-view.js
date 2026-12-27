import {inked} from './ink/shared.js';
import {MARK} from '../config/ink.js';
import {BoxGeometry,InstancedMesh,MeshLambertMaterial,Object3D,Color} from 'three';
import {LIMIT} from '../physics/debris.js';

export function debrisView(scene,world){
  const geo=new BoxGeometry(),p=geo.attributes.position;
  // Chip the same corner across all three incident faces.
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    p.setXYZ(i,x*(.88+.21*y-.14*z),y*(.91+.16*x+.19*z),z*(.9-.2*y));
  }
  geo.computeVertexNormals();
  const mesh=new InstancedMesh(geo,inked(new MeshLambertMaterial({flatShading:true}),{mark:MARK.effects,line:.45}),LIMIT);
  mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
  mesh.count=0;scene.add(mesh);
  const pose=new Object3D(),color=new Color();
  return ()=>{
    const pieces=world.debris?.pieces??[];
    mesh.visible=!!pieces.length;mesh.count=pieces.length;
    for(const [i,{body,size,color:tint,age,life}] of pieces.entries()){
      const q=body.quaternion;
      pose.position.copy(body.position);pose.quaternion.set(q.x,q.y,q.z,q.w);
      pose.scale.set(...size).multiplyScalar(Math.min(1,(life-age)*3));
      pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,color.setHex(tint));
    }
    if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}
  };
}
