import {Box3,Vector3,BufferAttribute,BufferGeometry} from 'three';

// Custom trim and surfaces built independently of the authored collision boxes.
// Clip only on a damaged chunk rebuild. Preserve UVs, tint, normals and ink attributes.
export function clipFractures(root,cuts){
  if(!cuts?.length)return;
  root.updateMatrixWorld(true);
  const box=new Box3(),point=new Vector3();
  root.traverse(mesh=>{
    if(!mesh.isMesh||mesh.userData.ground)return;
    const geo=mesh.geometry,pos=geo.attributes.position;
    if(!pos?.count||geo.groups.length&&Array.isArray(mesh.material))return;
    if(!geo.boundingBox)geo.computeBoundingBox();
    box.copy(geo.boundingBox).applyMatrix4(mesh.matrixWorld);
    const local=cuts.filter(q=>box.max.y>=q.y0&&box.min.y<=q.y1&&
      box.min.x<=q.x+q.hx+q.hz&&box.max.x>=q.x-q.hx-q.hz&&
      box.min.z<=q.z+q.hx+q.hz&&box.max.z>=q.z-q.hx-q.hz);
    if(!local.length)return;
    const attrs=Object.entries(geo.attributes);
    if(attrs.some(([,a])=>a.isInterleavedBufferAttribute))return;
    const extra=attrs.map(()=>[]),verts=[];
    function world(i){
      if(!verts[i])verts[i]=point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).clone();
      return verts[i];
    }
    function interpolate(i,j,t){
      const id=pos.count+extra[0].length/attrs[0][1].itemSize;
      verts[id]=world(i).clone().lerp(world(j),t);
      for(let a=0;a<attrs.length;a++){
        const {array,itemSize:n}=attrs[a][1],out=extra[a];
        const read=k=>k<array.length?array[k]:out[k-array.length];
        for(let k=0;k<n;k++)out.push(read(i*n+k)*(1-t)+read(j*n+k)*t);
      }
      return id;
    }
    let ids=geo.index?.array??Uint32Array.from({length:pos.count},(_,i)=>i),edited=false;
    // Reject untouched triangles in local coordinates before interpolating.
    // Cell batches store world coordinates with the identity transform.
    const P=pos.array;
    for(const {x,z,hx,hz,y0,y1,yaw} of local){
      const r=hx+hz+.01;
      const ax=x-r,bx=x+r,az=z-r,bz=z+r;
      const c=Math.cos(yaw),s=Math.sin(yaw);
      const planes=[p=>c*(p.x-x)-s*(p.z-z)-hx,p=>s*(p.z-z)-c*(p.x-x)-hx,
        p=>p.y-y1,p=>y0-p.y,p=>s*(p.x-x)+c*(p.z-z)-hz,p=>-s*(p.x-x)-c*(p.z-z)-hz];
      const out=[];
      for(let start=0;start<ids.length;start+=3){
        const a=ids[start],b=ids[start+1],d=ids[start+2];
        if(Math.max(a,b,d)<pos.count){
          const i=3*a,j=3*b,k=3*d;
          if(Math.max(P[i],P[j],P[k])<ax||Math.min(P[i],P[j],P[k])>bx||
             Math.max(P[i+1],P[j+1],P[k+1])<y0||Math.min(P[i+1],P[j+1],P[k+1])>y1||
             Math.max(P[i+2],P[j+2],P[k+2])<az||Math.min(P[i+2],P[j+2],P[k+2])>bz){
            out.push(a,b,d);continue;
          }
        }
        if(planes.some(f=>f(world(a))>.002&&f(world(b))>.002&&f(world(d))>.002)){
          out.push(a,b,d);continue;
        }
        edited=true;
        let poly=[a,b,d];
        for(const f of planes){
          const inside=[],outside=[];
          let i=poly.at(-1),di=f(world(i))-.002;
          for(const j of poly){
            const dj=f(world(j))-.002;
            if((di>0)!==(dj>0)){
              const k=interpolate(i,j,di/(di-dj));
              inside.push(k);outside.push(k);
            }
            (dj>0?outside:inside).push(j);
            i=j;di=dj;
          }
          for(let k=2;k<outside.length;k++)out.push(outside[0],outside[k-1],outside[k]);
          poly=inside;
          if(poly.length<3)break;
        }
      }
      ids=out;
    }
    if(!edited)return;
    const result=new BufferGeometry();
    attrs.forEach(([name,a],i)=>{
      const array=new a.array.constructor(a.array.length+extra[i].length);
      array.set(a.array);array.set(extra[i],a.array.length);
      result.setAttribute(name,new BufferAttribute(array,a.itemSize,a.normalized));
    });
    result.setIndex(ids);mesh.geometry=result;geo.dispose();
  });
}
