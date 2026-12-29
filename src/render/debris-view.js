import {inked} from './ink/shared.js';
import {MARK} from '../config/ink.js';
import {BufferGeometry,BufferAttribute,Mesh,DoubleSide,
  DynamicDrawUsage,MeshLambertMaterial,Object3D,Color,Matrix3,Vector3} from 'three';
import {LIMIT} from '../physics/debris.js';
import {fracturedShard,shardTurn} from './debris-geometry.js';
import {shardMap} from './debris-texture.js';

export function debrisView(scene,world){
  // Bake the rigid shard transforms into one batch using the ordinary scene and depth shaders.
  const shard=fracturedShard(),geo=new BufferGeometry();
  const base=shard.attributes,vertices=base.position.count,stride=shard.index.count;
  const uv=new Float32Array(LIMIT*vertices*2),index=new Uint16Array(LIMIT*stride);
  for(let i=0;i<LIMIT;i++){
    uv.set(base.uv.array,i*vertices*2);
    for(let j=0;j<stride;j++)index[i*stride+j]=shard.index.array[j]+i*vertices;
  }
  geo.setAttribute('uv',new BufferAttribute(uv,2));
  geo.setIndex(new BufferAttribute(index,1));
  for(const name of ['position','normal','color']){
    geo.setAttribute(name,new BufferAttribute(new Float32Array(LIMIT*vertices*3),3).setUsage(DynamicDrawUsage));
  }
  const {position,normal,color:colors}=geo.attributes;
  const surface=new MeshLambertMaterial({vertexColors:true,map:shardMap(),side:DoubleSide});
  const material=inked(surface,{mark:MARK.effects,line:.45});
  const mesh=new Mesh(geo,material);
  mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
  mesh.visible=false;mesh.userData.physicalShards=0;scene.add(mesh);
  const pose=new Object3D(),color=new Color(),p=new Vector3(),n=new Vector3(),normalFromPose=new Matrix3();
  const shards=new Map();
  return ()=>{
    const pieces=world.debris?.pieces??[];
    let count=0;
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
          const finish=new MeshLambertMaterial({color:piece.rgb?0xffffff:tint,vertexColors:!!piece.rgb,
            flatShading:true,side:DoubleSide});
          part=new Mesh(g,inked(finish,{mark:MARK.effects,line:.45}));
          part.castShadow=part.receiveShadow=true;
          scene.add(part);shards.set(piece,part);
        }
        part.position.copy(body.position);part.quaternion.set(q.x,q.y,q.z,q.w);
        part.scale.setScalar(Math.min(1,(life-age)*3));continue;
      }
      pose.position.copy(body.position);pose.quaternion.set(q.x,q.y,q.z,q.w);
      pose.scale.set(...size).multiplyScalar(Math.min(1,(life-age)*3));
      pose.updateMatrix();
      pose.matrix.multiply(shardTurn(size,tint));
      normalFromPose.getNormalMatrix(pose.matrix);
      color.setHex(tint);
      for(let j=0;j<vertices;j++){
        const k=count*vertices+j;
        p.fromBufferAttribute(base.position,j).applyMatrix4(pose.matrix);
        n.fromBufferAttribute(base.normal,j).applyNormalMatrix(normalFromPose);
        position.setXYZ(k,p.x,p.y,p.z);
        normal.setXYZ(k,n.x,n.y,n.z);
        colors.setXYZ(k,color.r,color.g,color.b);
      }
      count++;
    }
    mesh.userData.physicalShards=count;
    mesh.visible=count>0;
    geo.setDrawRange(0,count*stride);
    if(count)for(const attr of [position,normal,colors]){
      attr.clearUpdateRanges();attr.addUpdateRange(0,count*vertices*3);attr.needsUpdate=true;
    }
  };
}
