import {BufferAttribute,Matrix4} from 'three';

// Interpolate influences by bone identity. Raw interpolation of palette
// indices can put a new vertex on a completely unrelated limb.
export function skinChannels(geo){
  const joint=geo.attributes.skinIndex,weight=geo.attributes.skinWeight;
  if(!joint||!weight)return;
  const ids=[],weights=[];
  function add(i,j,t){
    const mix=new Map();
    for(const [v,share] of [[i,1-t],[j,t]]){
      for(let k=0;k<4;k++){
        const q=4*(v-joint.count)+k;
        const bone=q<0?joint.getComponent(v,k):ids[q];
        const w=share*(q<0?weight.getComponent(v,k):weights[q]);
        if(w>0)mix.set(bone,(mix.get(bone)??0)+w);
      }
    }
    const top=[...mix].sort((a,b)=>b[1]-a[1]).slice(0,4);
    const total=top.reduce((n,p)=>n+p[1],0);
    for(let k=0;k<4;k++){
      ids.push(top[k]?.[0]??0);
      weights.push(total?(top[k]?.[1]??0)/total:Number(k===0));
    }
  }
  function finish(result){
    const n=joint.count*4;
    const bones=new Uint16Array(n+ids.length),values=new Float32Array(n+ids.length);
    if(!joint.isInterleavedBufferAttribute&&!weight.isInterleavedBufferAttribute&&!weight.normalized){
      bones.set(joint.array);values.set(weight.array);
    }else for(let i=0;i<joint.count;i++)for(let k=0;k<4;k++){
      bones[i*4+k]=joint.getComponent(i,k);values[i*4+k]=weight.getComponent(i,k);
    }
    bones.set(ids,n);values.set(weights,n);
    result.setAttribute('skinIndex',new BufferAttribute(bones,4));
    result.setAttribute('skinWeight',new BufferAttribute(values,4));
  }
  return {add,finish};
}

// Rigid armor dominates vertex counts. Cache the complete bind-to-world
// transform per bone. Blended drivers use Three's full morph + skin path.
export function posedReader(mesh,local){
  const geo=mesh.geometry,{position,skinIndex,skinWeight}=geo.attributes;
  const cache=[],morph=geo.morphAttributes.position?.length;
  return (i,v)=>{
    if(mesh.isSkinnedMesh&&!morph&&skinWeight.getX(i)===1){
      const b=skinIndex.getX(i);
      if(!cache[b]){
        const m=new Matrix4().multiplyMatrices(mesh.bindMatrixInverse,mesh.skeleton.bones[b].matrixWorld)
          .multiply(mesh.skeleton.boneInverses[b]).multiply(mesh.bindMatrix);
        if(!local)m.premultiply(mesh.matrixWorld);
        cache[b]=m;
      }
      return v.fromBufferAttribute(position,i).applyMatrix4(cache[b]);
    }
    if(mesh.isSkinnedMesh||morph)mesh.getVertexPosition(i,v);
    else v.fromBufferAttribute(position,i);
    return local?v:v.applyMatrix4(mesh.matrixWorld);
  };
}

export function rangeFor(mesh,count){
  const map=mesh.geometry.userData.fractureRange;
  mesh.geometry.setDrawRange(0,map?.[Math.floor(count/3)]??count);
}
