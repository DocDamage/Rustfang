import {inked} from './ink/shared.js';
import {MARK} from '../config/ink.js';
import {BufferGeometry,BufferAttribute,Mesh,DoubleSide,BoxGeometry,InstancedMesh,
  MeshLambertMaterial,Object3D,Color} from 'three';
import {LIMIT} from '../physics/debris.js';

export function debrisView(scene,world){
  const geo=new BoxGeometry(),p=geo.attributes.position;
  // Chip the same corner across all three incident faces.
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    p.setXYZ(i,x*(.88+.21*y-.14*z),y*(.91+.16*x+.19*z),z*(.9-.2*y));
  }
  geo.computeVertexNormals();
  const mesh=new InstancedMesh(geo,inked(new MeshLambertMaterial({flatShading:true}),
    {mark:MARK.effects,line:.45}),LIMIT);
  mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
  mesh.count=0;scene.add(mesh);
  const pose=new Object3D(),color=new Color();
  const shards=new Map();
  return ()=>{
    const pieces=world.debris?.pieces??[];
    mesh.count=0;
    for(const [piece,part] of shards)if(!pieces.includes(piece)){
      scene.remove(part);part.geometry.dispose();part.material.dispose();shards.delete(piece);
    }
    for(const [i,{body,size,color:tint,age,life}] of pieces.entries()){
      const q=body.quaternion;
      const piece=pieces[i];
      if(piece.fragment){
        let part=shards.get(piece);
        if(!part){
          const g=new BufferGeometry();
          g.setAttribute('position',new BufferAttribute(piece.fragment,3));
          if(piece.rgb)g.setAttribute('color',new BufferAttribute(piece.rgb,3));
          g.computeVertexNormals();
          part=new Mesh(g,inked(new MeshLambertMaterial({color:piece.rgb?0xffffff:tint,
            vertexColors:!!piece.rgb,flatShading:true,side:DoubleSide}),{mark:MARK.effects,line:.45}));
          part.castShadow=part.receiveShadow=true;
          scene.add(part);shards.set(piece,part);
        }
        part.position.copy(body.position);part.quaternion.set(q.x,q.y,q.z,q.w);
        part.scale.setScalar(Math.min(1,(life-age)*3));continue;
      }
      pose.position.copy(body.position);pose.quaternion.set(q.x,q.y,q.z,q.w);
      pose.scale.set(...size).multiplyScalar(Math.min(1,(life-age)*3));
      pose.updateMatrix();mesh.setMatrixAt(mesh.count,pose.matrix);mesh.setColorAt(mesh.count++,color.setHex(tint));
    }
    mesh.visible=mesh.count>0;
    if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}
  };
}
