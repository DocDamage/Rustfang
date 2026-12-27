import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,DoubleSide,Color} from 'three';


export function remains(q,o){
  const {pieces,point,deck,depth,mat}=o.cut,lo=deck?-depth:-depth/2,hi=deck?.04:depth/2;
  for(const ring of pieces){
    for(const h of [lo,hi]){
      const pts=ring.map(([u,v])=>point(u,v,h));
      for(let j=2;j<pts.length;j++)q.face([pts[0],pts[j-1],pts[j]],deck?0x464353:mat.color);
    }
    for(let i=0;i<ring.length;i++){
      const p=ring[i],r=ring[(i+1)%ring.length];
      q.face([point(...p,lo),point(...p,hi),point(...r,hi),point(...r,lo)],mat.edge);
    }
  }
}

// One draw call for the whole field. The fixed-step world owns every
// position, orientation and contact. Camera changes never restart physics.
export function fragments(field,content,resident,free,solid){
  const key='debris';
  let old=resident.get(key);
  if(old?.generation!==field.generation){
    if(old){content.remove(old.mesh);free(old.mesh,solid);resident.delete(key);}
    if(!field.pieces.length)return;
    const xyz=[],colors=[],color=new Color(),parts=[];
    for(const {body,shape,mat} of field.pieces){
      const vertices=[];
      shape.faces.forEach((face,k)=>{
        color.setHex(k<2?mat.color:mat.edge);
        for(let j=2;j<face.length;j++)for(const i of [face[0],face[j-1],face[j]]){
          vertices.push(shape.vertices[i]);xyz.push(0,0,0);
          colors.push(color.r,color.g,color.b);
        }
      });
      parts.push({body,vertices});
    }
    const geo=new BufferGeometry(),pos=new Float32BufferAttribute(xyz,3);
    geo.setAttribute('position',pos);geo.setAttribute('color',new Float32BufferAttribute(colors,3));
    const mesh=new Mesh(geo,new MeshBasicMaterial({vertexColors:true,side:DoubleSide}));
    mesh.frustumCulled=false;content.add(mesh);
    old={mesh,pos,parts,generation:field.generation};resident.set(key,old);
  }
  if(!old)return;
  let i=0;
  for(const {body,vertices} of old.parts){
    const out=body.position.clone();
    for(const v of vertices){
      body.pointToWorldFrame(v,out);old.pos.setXYZ(i++,out.x,out.y,out.z);
    }
  }
  old.pos.needsUpdate=true;
}
