import {Vector3} from 'three';
// Compare oriented edges in posed space across UV/material seams. A zero
// result is necessary, not sufficient, for a manifold without self contacts.
export function unmatched(m){
  const g=m.geometry,p=new Vector3(),weld=new Map(),edges=new Map();
  const n=g.attributes.position.count,id=new Uint32Array(n);
  for(let i=0;i<n;i++){
    m.getVertexPosition(i,p);
    const k=[p.x,p.y,p.z].map(v=>Math.round(v*1e5)).join(',');
    if(!weld.has(k))weld.set(k,i);
    id[i]=weld.get(k);
  }
  const indices=g.index?.array;
  for(let i=0;i<(indices?.length??n);i++){
    const j=i%3===2?i-2:i+1;
    const a=id[indices?indices[i]:i],b=id[indices?indices[j]:j];
    if(a===b)continue;
    const k=Math.min(a,b)*n+Math.max(a,b);
    const v=(edges.get(k)??0)+(a<b?1:-1);
    if(v)edges.set(k,v);else edges.delete(k);
  }
  return edges.size;
}
