import {Bone,BufferAttribute,Skeleton,SkinnedMesh,Vector3} from 'three';

const text=new TextDecoder();
export function readBones(data){
  const len=data.getUint32(4,true);
  const description=JSON.parse(text.decode(new Uint8Array(data.buffer,8,len)));
  if(description.length!==32)throw Error('Missing driver bones');
  return [description,len+8];
}

export function readWeights(geo,data,cursor,bones){
  const n=geo.attributes.position.count;
  const ids=new Uint8Array(n*4),weights=new Uint8Array(n*4);
  for(let i=0;i<n*4;i+=4,cursor+=8){
    let sum=0;
    for(let j=0;j<4;j++){
      ids[i+j]=data.getUint8(cursor+j);
      if(ids[i+j]>=bones.length)throw Error('Bad driver joint');
      sum+=weights[i+j]=data.getUint8(cursor+4+j);
    }
    if(sum!==255)throw Error('Unnormalised skin weights');
  }
  geo.setAttribute('skinIndex',new BufferAttribute(ids,4));
  geo.setAttribute('skinWeight',new BufferAttribute(weights,4,true));
  const targets=data.getUint8(cursor++);
  if(targets){
    geo.morphTargetsRelative=true;
    geo.morphAttributes.position=[];
    for(let i=0;i<targets;i++){
      const delta=new BufferAttribute(new Float32Array(n*3),3);
      delta.name=text.decode(new Uint8Array(data.buffer,cursor,12)).split('\0')[0];
      const rows=data.getUint16(cursor+12,true);
      cursor+=14;
      for(let j=0;j<rows;j++,cursor+=8){
        const index=data.getUint16(cursor,true);
        if(index>=n)throw Error('Bad expression vertex');
        for(let k=0;k<3;k++)delta.array[index*3+k]=data.getInt16(cursor+2+2*k,true)/10000;
      }
      geo.morphAttributes.position.push(delta);
    }
  }
  return cursor;
}

export function growBones(root,description){
  const bones={},rest={};
  const order=description.map(([name,parent,p])=>{
    const bone=bones[name]=new Bone();
    bone.name=name;
    rest[name]=new Vector3(...p);
    bone.position.copy(rest[name]);
    if(parent)bone.position.sub(rest[parent]);
    (parent?bones[parent]:root).add(bone);
    return bone;
  });
  return {bones,rest,order};
}
// Retain the authored transforms as animation controls. A shared bind palette deforms
// every section in the same rest space and the weapons inherit actual wrist transforms.
export function bindDriver(rig,description){
  const {root,limbs}=rig,{bones,order}=growBones(root,description);
  root.updateMatrixWorld(true);
  const skeleton=new Skeleton(order);
  const meshes=[];
  root.traverse(o=>{if(o.isMesh&&o.geometry.attributes.skinIndex)meshes.push(o);});
  for(const mesh of meshes){
    const skin=new SkinnedMesh(mesh.geometry,mesh.material);
    skin.frustumCulled=false;
    skin.castShadow=skin.receiveShadow=true;
    skin.bind(skeleton,mesh.matrixWorld);
    const parent=mesh.parent;
    mesh.removeFromParent();parent.add(skin);
    if(parent===rig.face)rig.expression=skin;
  }
  for(const [i,limb] of limbs.entries()){
    for(const item of limb.items)bones['wrist'+i].attach(item);
  }
  rig.bones=bones;
  rig.skeleton=skeleton;
  rig.skins=meshes.length;
  return rig;
}
