import {repairSurface,repairFragment} from './fracture-repair.js';
import {shellGeometry} from './sheet-shell.js';
import {sectionBuilder,stitch} from './fracture-caps.js';
import {posedReader,skinChannels} from './fracture-skin.js';
import {Matrix4,Mesh,Color,Box3,Vector3,BufferAttribute,BufferGeometry} from 'three';

// Custom trim and surfaces built independently of the authored collision boxes.
// Clip only on a damaged chunk rebuild. Preserve UVs, tint, normals and ink attributes.
export function clipFractures(root,cuts,localSpace=false,onPiece=null){
  if(!cuts.length)return;
  if(!localSpace)root.updateMatrixWorld(true);
  const box=new Box3(),point=new Vector3();
  const instances=[];
  root.traverse(mesh=>{
    if(mesh.isInstancedMesh)instances.push(mesh);
    if(localSpace&&mesh.userData.splitInstance&&mesh.parent?.isInstancedMesh){
      // An earlier cut promoted this instance to a child. Reuse the
      // instance transform when clipping subsequent holes in batch space.
      const temp=new Mesh(mesh.geometry,mesh.material);
      temp.matrixAutoUpdate=false;temp.matrix.copy(mesh.matrix);temp.matrixWorldNeedsUpdate=true;
      clipFractures(temp,cuts,false,batchSink(mesh.parent,onPiece));
      mesh.geometry=temp.geometry;
      return;
    }
    if(!mesh.isMesh||(!localSpace&&mesh.userData.cabin)||mesh.isInstancedMesh||(!localSpace&&
      (mesh.userData.publicGate||mesh.parent?.userData.publicLift)))return;
    const source=mesh.geometry;
    let geo=source,pos=geo.attributes.position;
    if(!pos?.count)return;
    if(!geo.boundingBox)geo.computeBoundingBox();
    box.copy(geo.boundingBox);if(!localSpace)box.applyMatrix4(mesh.matrixWorld);
    const posed=mesh.isSkinnedMesh||geo.morphAttributes.position?.length;

    const local=posed?cuts:cuts.filter(q=>box.max.y>=q.y0&&box.min.y<=q.y1&&
      box.min.x<=q.x+q.hx+q.hz&&box.max.x>=q.x-q.hx-q.hz&&
      box.min.z<=q.z+q.hx+q.hz&&box.max.z>=q.z-q.hx-q.hz);
    if(!local.length)return;
    geo=shellGeometry(source);
    pos=geo.attributes.position;
    mesh.geometry=geo;
    try{
    const read=posedReader(mesh,localSpace);
    // The forge gives each triangle one shared joint. Avoid general
    // weight blending on that path and copy its palette slots exactly.
    const rigid=geo.userData.rigidSkin;
    const skin=rigid?null:skinChannels(geo);
    const channels=Object.entries(geo.attributes).filter(([name])=>!skin||!['skinIndex','skinWeight'].includes(name));
    for(const [key,list] of Object.entries(geo.morphAttributes)){
      list.forEach((a,i)=>channels.push([{key,i},a]));
    }
    const attrs=channels.map(([name,a])=>{
      if(!a.isInterleavedBufferAttribute)return [name,a];
      const {itemSize:n,data,offset}=a,array=new data.array.constructor(a.count*n);
      for(let i=0;i<a.count;i++)for(let j=0;j<n;j++)array[n*i+j]=data.array[i*data.stride+offset+j];
      return [name,new BufferAttribute(array,n,a.normalized)];
    });
    const extra=attrs.map(()=>[]),verts=[];
    function world(i){
      if(!verts[i]){
        read(i,point);
        verts[i]=point.clone();
      }
      return verts[i];
    }
    function interpolate(i,j,t){
      const id=pos.count+extra[0].length/attrs[0][1].itemSize;
      skin?.add(i,j,t);
      verts[id]=world(i).clone().lerp(world(j),t);
      for(let a=0;a<attrs.length;a++){
        const {array,itemSize:n}=attrs[a][1],out=extra[a];
        const read=k=>k<array.length?array[k]:out[k-array.length];
        for(let k=0;k<n;k++)out.push(rigid&&(attrs[a][0]==='skinIndex'||attrs[a][0]==='skinWeight')?
          read(i*n+k):read(i*n+k)*(1-t)+read(j*n+k)*t);
      }
      return id;
    }
    let ids=geo.index?.array??Uint32Array.from({length:pos.count},(_,i)=>i),edited=false;
    let groups=geo.groups,range=geo.userData.fractureRange,draw=geo.drawRange;
    const track=mesh.isSkinnedMesh||Number.isFinite(draw.count);
    for(const cut of local){
      const {x,z,hx,hz,y0,y1,yaw=0}=cut;
      const c=Math.cos(yaw),s=Math.sin(yaw);
      const planes=[p=>c*(p.x-x)-s*(p.z-z)-hx,p=>s*(p.z-z)-c*(p.x-x)-hx,
        p=>p.y-y1,p=>y0-p.y,p=>s*(p.x-x)+c*(p.z-z)-hz,p=>-s*(p.x-x)-c*(p.z-z)-hz];
      // Six-bit plane classification avoids allocating Vector3 objects and
      // interpolation buffers for the vast majority of a moving machine.
      const mask=new Uint8Array(pos.count);
      const joints=rigid?geo.attributes.skinIndex.array:null;
      const exclude=rigid?new Uint8Array(mesh.skeleton.bones.length).fill(63):null;
      let outside=63;
      for(let i=0;i<pos.count;i++){
        read(i,point);
        const dx=point.x-x,dz=point.z-z,u=dx*c-dz*s,v=dx*s+dz*c;
        mask[i]=(u>hx+.002?1:u< -hx-.002?2:0)|(v>hz+.002?16:v< -hz-.002?32:0)|
          (point.y>y1+.002?4:point.y<y0-.002?8:0);
        outside&=mask[i];
        if(rigid)exclude[joints[4*i]]&=mask[i];
      }
      if(outside&&!extra[0].length)continue;
      const section=sectionBuilder(world,planes,interpolate);
      const out=[],ranges=[],prefix=track?new Uint32Array(1+ids.length/3):null;
      let group=0;
      function record(){
        const g=groups[group++];
        const start=ranges.length?ranges.at(-1).start+ranges.at(-1).count:0;
        ranges.push({start,count:out.length-start,materialIndex:g.materialIndex});
      }
      const bits=i=>i<mask.length?mask[i]:planes.reduce((m,f,k)=>m|((f(world(i))>.002)<<k),0);
      for(let start=0;start<ids.length;start+=3){
        if(track)prefix[start/3]=out.length;
        while(group<groups.length&&start>=groups[group].start+groups[group].count)record();
        const a=ids[start],b=ids[start+1],d=ids[start+2];
        const A=bits(a),B=bits(b),D=bits(d),common=A&B&D,any=A|B|D;
        if(common){
          out.push(a,b,d);
          // A plane before the first rejecting plane can still contribute
          // part of a closed contour, even on a distant triangle.
          if((!rigid||a>=pos.count||!exclude[joints[4*a]])&&(any&((common&-common)-1)))section.slice([a,b,d]);
          continue;
        }
        if(!any)section.slice([a,b,d],6);
        else if(!section.slice([a,b,d],0,out))out.push(a,b,d);
      }
      const {inside,original}=section.finish();
      if(inside.length){
        edited=true;
        for(let j=original;j<inside.length;j+=3)out.push(inside[j+2],inside[j+1],inside[j]);
        if(onPiece){
          const idx=attrs.findIndex(([name])=>name==='color');
          const color=idx<0?null:(i,k)=>{
            const a=attrs[idx][1];
            return i<a.count?a.getComponent(i,k):extra[idx][(i-a.count)*a.itemSize+k];
          };
          const patch=repairFragment(inside,world);
          for(const i of patch)inside.push(i);
          onPiece(inside,world,mesh,cut,color,original);
        }
      }
      while(group<groups.length)record();
      if(track)prefix[ids.length/3]=out.length;
      const joined=edited&&cut===local.at(-1)?stitch(out,pos.count,world,interpolate,ranges,prefix,mask):out;
      if(track){

        range=range?range.map(n=>prefix[n/3]):prefix;
        const start=prefix[Math.floor(draw.start/3)]??0;
        const end=prefix[Math.floor((draw.start+draw.count)/3)]??joined.length;
        draw={start,count:end-start};
      }
      groups=ranges;ids=joined;
    }
    if(!edited)return;
    const result=new BufferGeometry();
    attrs.forEach(([name,a],i)=>{
      const array=new a.array.constructor(a.array.length+extra[i].length);
      array.set(a.array);array.set(extra[i],a.array.length);
      const attr=new BufferAttribute(array,a.itemSize,a.normalized);
      attr.name=a.name;attr.gpuType=a.gpuType;
      if(typeof name==='string')result.setAttribute(name,attr);
      else (result.morphAttributes[name.key]??=[])[name.i]=attr;
    });
    skin?.finish(result);
    const repair=repairSurface(result,ids,rigid);
    if(repair.length){
      const end=ids.length;
      ids=ids.concat(repair);
      if(groups.length)groups.at(-1).count+=repair.length;
      if(track){
        if(draw.start+draw.count===end)draw.count+=repair.length;
        range[range.length-1]=ids.length;
      }
    }
    result.setIndex(ids);
    for(const g of groups)if(g.count)result.addGroup(g.start,g.count,g.materialIndex);
    result.morphTargetsRelative=geo.morphTargetsRelative;
    result.userData={...geo.userData,fractureSolid:true};
    if(track){
      result.userData.fractureRange=range;
      result.setDrawRange(draw.start,draw.count);
    }
    if(mesh.isSkinnedMesh)mesh.boundingBox=mesh.boundingSphere=null;
    mesh.geometry=result;
    }finally{if(mesh.geometry===geo)mesh.geometry=source;}
  });
  for(const batch of instances)splitInstances(batch,cuts,onPiece,localSpace);
}

// Leave untouched instances in their original draw call. Only promoted meshes
// get private geometry. Don't move or recolor the shared batch geometry.
function batchSink(batch,sink){
  // The detached points and cut are already in the batch coordinate frame.
  return sink&&((ids,read,mesh,q,color,n)=>sink(ids,read,batch,q,color,n));
}

function splitInstances(batch,cuts,onPiece,localSpace){
  const matrix=new Matrix4(),world=new Matrix4(),box=new Box3(),tint=new Color();
  const geo=batch.geometry;
  if(!geo.boundingBox)geo.computeBoundingBox();
  for(let i=0;i<batch.count;i++){
    batch.getMatrixAt(i,matrix);
    if(matrix.determinant()===0)continue;
    if(localSpace)world.copy(matrix);
    else world.multiplyMatrices(batch.matrixWorld,matrix);
    box.copy(geo.boundingBox).applyMatrix4(world);
    if(!cuts.some(q=>box.max.y>=q.y0&&box.min.y<=q.y1&&box.min.x<=q.x+q.hx+q.hz&&
       box.max.x>=q.x-q.hx-q.hz&&box.min.z<=q.z+q.hx+q.hz&&box.max.z>=q.z-q.hx-q.hz))continue;
    const part=new Mesh(geo,batch.material);
    part.matrixAutoUpdate=false;part.matrix.copy(world);part.matrixWorldNeedsUpdate=true;
    clipFractures(part,cuts,false,localSpace?batchSink(batch,onPiece):onPiece);
    if(part.geometry===geo)continue;
    part.matrix.copy(matrix);part.matrixWorldNeedsUpdate=true;
    part.castShadow=batch.castShadow;part.receiveShadow=batch.receiveShadow;
    if(batch.instanceColor){
      batch.getColorAt(i,tint);
      const color=part.geometry.attributes.color;
      if(color)for(let j=0;j<color.count;j++){
        color.setXYZ(j,color.getX(j)*tint.r,color.getY(j)*tint.g,color.getZ(j)*tint.b);
      }
      else{
        const rgb=new Float32Array(part.geometry.attributes.position.count*3);
        for(let j=0;j<rgb.length;j+=3)tint.toArray(rgb,j);
        part.geometry.setAttribute('color',new BufferAttribute(rgb,3));
        const copy=m=>{const material=m.clone();material.vertexColors=true;return material;};
        part.material=Array.isArray(batch.material)?batch.material.map(copy):copy(batch.material);
      }
    }
    part.userData.splitInstance=true;
    batch.add(part);
    batch.setMatrixAt(i,matrix.makeScale(0,0,0));
    batch.instanceMatrix.needsUpdate=true;
  }
}
