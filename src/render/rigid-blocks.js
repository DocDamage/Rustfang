import {Box3,Matrix4,Vector3} from 'three';

// Consecutive triangles from the forge usually share a bone. Bound them
// in bind space once. Mixed-joint caps always take the exact path.
export function rigidBlocks(mesh){
  const g=mesh.geometry,{position,skinIndex}=g.attributes;
  if(!g.userData.rigidSkin||g.morphAttributes.position?.length)return null;
  const ids=g.index?.array,n=ids?.length??position.count;
  const list=[],p=new Vector3(),at=i=>ids?ids[i]:i;
  let block;
  for(let i=0;i+2<n;i+=3){
    let bone=skinIndex.getX(at(i));
    if(bone!==skinIndex.getX(at(i+1))||bone!==skinIndex.getX(at(i+2)))bone=-1;
    if(!block||block.bone!==bone||i-block.start>=288){
      block={bone,start:i,end:i,local:new Box3(),world:new Box3()};
      list.push(block);
    }
    block.end+=3;
    if(bone>=0)for(let j=i;j<i+3;j++)block.local.expandByPoint(p.fromBufferAttribute(position,at(j)));
  }
  const matrix=new Matrix4();
  let revision=-1;
  return (pose,center,r,start,end,visit)=>{
    if(revision!==pose){
      revision=pose;
      let last=-1;
      for(const b of list){
        if(b.bone<0)continue;
        if(last!==b.bone){
          last=b.bone;
          matrix.multiplyMatrices(mesh.bindMatrixInverse,mesh.skeleton.bones[last].matrixWorld)
            .multiply(mesh.skeleton.boneInverses[last]).multiply(mesh.bindMatrix).premultiply(mesh.matrixWorld);
        }
        b.world.copy(b.local).applyMatrix4(matrix);
      }
    }
    for(const b of list){
      if(b.start>=end)break;
      if(b.end<=start)continue;
      if(b.bone>=0&&b.world.distanceToPoint(center)>r+1e-5)continue;
      visit(Math.max(start,b.start),Math.min(end,b.end));
    }
  };
}
