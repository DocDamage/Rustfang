import {BufferAttribute} from 'three';

// Bake a short optical path in the undeformed figure. Cast along the dominant normal axis,
// project back onto the normal and stop at the first opposite-facing skin triangle.
// This follows the animated vertex and requires no screen-space or per-frame depth passes.
const tissue=k=>k===1||k===2||k===9||k===13;
const cell=x=>Math.floor(x*64);
const key=(a,b)=>a*512+b;

export function skinDepth(geometry,kind){
  const {position,normal}=geometry.attributes;
  const p=position.array,indices=geometry.index.array;
  const bytes=new Uint8Array(position.count).fill(255);
  const buckets=[[],[],[]];
  for(let i=0;i<kind.length;i++){
    if(!tissue(kind[i]))continue;
    const a=Math.abs(normal.getX(i)),b=Math.abs(normal.getY(i)),c=Math.abs(normal.getZ(i));
    buckets[a>b&&a>c?0:b>c?1:2].push(i);
  }
  for(let axis=0;axis<3;axis++){
    if(!buckets[axis].length)continue;
    const u=(axis+1)%3,v=(axis+2)%3;
    const grid=new Map();
    for(const i of buckets[axis]){
      const hash=key(cell(p[i*3+u]),cell(p[i*3+v]));
      if(!grid.has(hash))grid.set(hash,[]);
      grid.get(hash).push(i);
    }
    for(let j=0;j<indices.length;j+=3){
      const id=indices[j];
      if(!tissue(kind[id]))continue;
      const a=id*3,b=indices[j+1]*3,c=indices[j+2]*3;
      const x=p[a+u],y=p[a+v],z=p[a+axis];
      const bx=p[b+u]-x,by=p[b+v]-y,cx=p[c+u]-x,cy=p[c+v]-y;
      const det=bx*cy-cx*by;
      if(Math.abs(det)<1e-10)continue;
      const left=cell(Math.min(x,p[b+u],p[c+u])),right=cell(Math.max(x,p[b+u],p[c+u]));
      const low=cell(Math.min(y,p[b+v],p[c+v])),high=cell(Math.max(y,p[b+v],p[c+v]));
      for(let l=left;l<=right;l++)for(let h=low;h<=high;h++){
        const list=grid.get(key(l,h));
        if(!list)continue;
        for(const i of list){
          if(kind[i]!==kind[id])continue;
          const dir=normal.getComponent(i,axis);
          if(dir*det>=0)continue;
          const dx=p[i*3+u]-x,dy=p[i*3+v]-y;
          const s=(dx*cy-dy*cx)/det,t=(bx*dy-by*dx)/det;
          if(s<-.0001||t<-.0001||s+t>1.0001)continue;
          const exit=z+s*(p[b+axis]-z)+t*(p[c+axis]-z);
          const mm=(p[i*3+axis]-exit)*dir*1000;
          if(mm>1.2&&mm<63.75)bytes[i]=Math.min(bytes[i],Math.round(mm*4));
        }
      }
    }
  }
  // Quarter millimetres. Unclosed or thick shapes stay opaque to transmitted light.
  geometry.setAttribute('opticalDepth',new BufferAttribute(bytes,1));
}
