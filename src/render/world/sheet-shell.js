import {orientSheets} from './orient-sheets.js';
import {BufferGeometry,BufferAttribute,Vector3} from 'three';

// Close open, consistently wound sheets before cutting them. Weld geometric
// seams for adjacency only. Keep separate paint, UV and skin indices.
const cache=new WeakMap();
export function shellGeometry(g,oriented=false){
  if(g.userData.fractureSolid)return g;
  if(cache.has(g)){
    const r=cache.get(g);
    if(r!==g&&!r.userData.fractureRange)r.setDrawRange(g.drawRange.start,g.drawRange.count);
    else if(r!==g){
      const map=i=>r.userData.fractureRange[Math.floor(i/3)]??r.index.count;
      const {start,count}=g.drawRange;
      r.setDrawRange(map(start),map(start+count)-map(start));
    }
    return r;
  }
  const pos=g.attributes.position,n=pos.count,idx=g.index?.array;
  const count=idx?.length??n,at=i=>idx?idx[i]:i;
  const weld=new Uint32Array(n),labels=new Map(),parents=new Uint32Array(n);
  const joints=g.attributes.skinIndex;
  for(let i=0;i<n;i++){
    const key=Math.round(pos.getX(i)*1e5)+','+Math.round(pos.getY(i)*1e5)+','+
      Math.round(pos.getZ(i)*1e5)+(joints?','+joints.getX(i):'');
    if(!labels.has(key))labels.set(key,i);
    weld[i]=labels.get(key);parents[i]=i;
  }
  function root(i){
    while(i!==parents[i]){parents[i]=parents[parents[i]];i=parents[i];}
    return i;
  }
  const edges=new Map(),bad=[];
  const next=i=>i%3===2?i-2:i+1;
  for(let i=0;i<count;i++){
    const a=weld[at(i)],b=weld[at(next(i))];
    if(a===b)continue;
    parents[root(a)]=root(b);
    const k=a*n+b;
    if(edges.has(k))bad.push(a);
    if(!edges.delete(b*n+a))edges.set(k,i);
  }
  if(bad.length&&!oriented&&!joints){
    const corrected=orientSheets(count,at,weld);
    if(corrected){
      // Retain the original attribute buffers, groups and draw order.
      const copy=new BufferGeometry();
      copy.attributes=g.attributes;copy.morphAttributes=g.morphAttributes;
      copy.morphTargetsRelative=g.morphTargetsRelative;
      copy.groups=g.groups;copy.userData=g.userData;
      copy.setIndex(new BufferAttribute(corrected,1));
      copy.setDrawRange(g.drawRange.start,g.drawRange.count);
      const result=shellGeometry(copy,true);
      cache.set(g,result);
      return result;
    }
  }
  const open=new Set(),rim=new Set(edges.values());
  for(const i of rim)open.add(root(weld[at(i)]));
  for(const a of bad)open.delete(root(a));
  if(!open.size){cache.set(g,g);return g;}
  const normals=new Map(),copies=new Map(),out=[],prefix=new Uint32Array(count/3+1);
  const a=new Vector3(),b=new Vector3(),c=new Vector3();
  const back=i=>{
    if(!copies.has(i))copies.set(i,n+copies.size);
    return copies.get(i);
  };
  for(let i=0;i<count;i+=3){
    prefix[i/3]=out.length;
    const u=at(i),v=at(i+1),w=at(i+2);
    out.push(u,v,w);
    if(!open.has(root(weld[u])))continue;
    a.fromBufferAttribute(pos,u);b.fromBufferAttribute(pos,v).sub(a);
    c.fromBufferAttribute(pos,w).sub(a);b.cross(c).normalize();
    out.push(back(w),back(v),back(u));
    for(let j=i;j<i+3;j++){
      const p=at(j),q=at(next(j)),key=weld[p];
      if(!normals.has(key))normals.set(key,new Vector3());
      normals.get(key).add(b);
      if(rim.has(j))out.push(q,p,back(p),q,back(p),back(q));
    }
  }
  prefix[count/3]=out.length;
  // A thin return lip gives decals and single-sided panels finite volume.
  const thickness=g.userData.fractureThickness??.012;
  for(const v of normals.values())v.normalize().multiplyScalar(-thickness);
  function extend(attr,name){
    const d=attr.itemSize;
    const array=attr.isInterleavedBufferAttribute?attr.data.array:attr.array;
    const r=new BufferAttribute(new array.constructor((n+copies.size)*d),d,attr.normalized);
    r.name=attr.name;r.gpuType=attr.gpuType;
    if(!attr.isInterleavedBufferAttribute)r.array.set(attr.array);
    else for(let i=0;i<n;i++)for(let j=0;j<d;j++){
      r.array[i*d+j]=array[i*attr.data.stride+attr.offset+j];
    }
    for(const [i,j] of copies){
      r.copyAt(j,r,i);
      if(name==='position'){
        a.fromBufferAttribute(r,i).add(normals.get(weld[i]));
        r.setXYZ(j,a.x,a.y,a.z);
      }else if(name==='normal')r.setXYZ(j,-r.getX(i),-r.getY(i),-r.getZ(i));
    }
    return r;
  }
  const result=new BufferGeometry();
  for(const [name,attr] of Object.entries(g.attributes))result.setAttribute(name,extend(attr,name));
  for(const [name,list] of Object.entries(g.morphAttributes)){
    result.morphAttributes[name]=list.map(attr=>extend(attr,g.morphTargetsRelative&&name==='position'?'delta':name));
  }
  result.morphTargetsRelative=g.morphTargetsRelative;
  result.setIndex(out);
  const map=i=>prefix[Math.floor(i/3)]??out.length;
  for(const {start,count,materialIndex} of g.groups)result.addGroup(map(start),
    map(start+count)-map(start),materialIndex);
  const draw=g.drawRange;
  result.setDrawRange(map(draw.start),map(draw.start+draw.count)-map(draw.start));
  result.userData={...g.userData,fractureSolid:true,fractureRange:prefix};
  cache.set(g,result);
  return result;
}
