// Cancel oriented edges with multiplicity. Weld attribute seams only when the
// vertices share a deformation trajectory, including every position morph.
// Flat tables avoid allocating a Map entry for every edge of a large
// building. Store full indices, not just hashes, to preserve coincident seams.
function tableSize(n){
  let size=16;
  while(size<n*1.5)size*=2;
  return size;
}
function mix(x){
  x=Math.imul(x^(x>>>16),0x7feb352d);
  x=Math.imul(x^(x>>>15),0x846ca68b);
  return x^(x>>>16);
}
function boundaries(ids,count,label,point,equal){
  if(!ids.length)return [];
  const weld=new Uint32Array(count);
  if(equal){
    const slots=new Uint32Array(tableSize(Math.min(ids.length,count))),mask=slots.length-1;
    for(let n=0;n<ids.length;n++){
      const i=ids[n];
      if(weld[i])continue;
      let k=mix(label(i))&mask;
      while(slots[k]&&!equal(i,slots[k]-1))k=(k+1)&mask;
      weld[i]=slots[k]|| (slots[k]=i+1);
    }
  }else{
    const canonical=new Map();
    for(const i of ids)if(!weld[i]){
      const k=label(i);
      let v=canonical.get(k);
      if(v===undefined){v=i;canonical.set(k,i);}
      weld[i]=v+1;
    }
  }
  const size=tableSize(ids.length),mask=size-1;
  const first=new Uint32Array(size),last=new Uint32Array(size),balance=new Int32Array(size);
  function edge(a,b){
    if(a===b)return;
    const u=Math.min(a,b),v=Math.max(a,b);
    let slot=mix(Math.imul(u,73856093)^Math.imul(v,19349663))&mask;
    while(first[slot]&&(first[slot]!==u||last[slot]!==v))slot=(slot+1)&mask;
    first[slot]=u;last[slot]=v;
    balance[slot]+=a<b?1:-1;
  }
  for(let n=0;n<ids.length;n+=3){
    const a=weld[ids[n]],b=weld[ids[n+1]],c=weld[ids[n+2]];
    edge(a,b);edge(b,c);edge(c,a);
  }
  const links=new Map();
  for(let k=0;k<size;k++){
    const total=balance[k];
    if(!total)continue;
    const x=first[k]-1,y=last[k]-1;
    const from=total>0?y:x,to=total>0?x:y;
    if(!links.has(from))links.set(from,[]);
    for(let i=0;i<Math.abs(total);i++)links.get(from).push(to);
  }
  const extra=[];
  // Split walks at revisited vertices. Never span two shells joined at a
  // single vertex. Short diagonals close thin cracks before larger gaps.
  for(const [start,arcs] of links)while(arcs.length){
    const stack=[],seen=new Map();
    let v=start;
    while(links.get(v)?.length){
      seen.set(v,stack.length);stack.push(v);v=links.get(v).pop();
      if(!seen.has(v))continue;
      const ring=stack.splice(seen.get(v));
      for(const i of ring)seen.delete(i);
      while(ring.length>3){
        let j=0,best=Infinity;
        if(ring.length<=128)for(let k=0;k<ring.length;k++){
          const a=point(ring[(k+ring.length-1)%ring.length]),b=point(ring[(k+1)%ring.length]);
          const d=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;
          if(d<best){best=d;j=k;}
        }
        extra.push(ring[(j+ring.length-1)%ring.length],ring[j],ring[(j+1)%ring.length]);
        ring.splice(j,1);
      }
      if(ring.length===3)extra.push(...ring);
      if(!stack.length)break;
    }
  }
  return extra;
}

export function repairSurface(g,ids,rigid=false){
  const {position:p,skinIndex:j,skinWeight:w}=g.attributes;
  const morph=g.morphAttributes.position??[];
  const point=i=>({x:p.getX(i),y:p.getY(i),z:p.getZ(i)});
  // Rigid armor and static surfaces need only a position and joint.
  // Check every hash collision exactly, including coincident moving parts.
  if((!j||rigid)&&!morph.length&&p.itemSize===3&&p.array instanceof Float32Array&&!p.isInterleavedBufferAttribute){
    const bits=new Int32Array(p.array.buffer,p.array.byteOffset,p.array.length);
    const word=k=>p.array[k]===0?0:bits[k];
    const joint=i=>j?j.getX(i):0;
    const hash=i=>Math.imul(word(3*i),73856093)^Math.imul(word(3*i+1),19349663)^
      Math.imul(word(3*i+2),83492791)^joint(i);
    const equal=(a,b)=>joint(a)===joint(b)&&p.getX(a)===p.getX(b)&&p.getY(a)===p.getY(b)&&p.getZ(a)===p.getZ(b);
    return boundaries(ids,p.count,hash,point,equal);
  }
  const key=i=>{
    let k=p.getX(i)+','+p.getY(i)+','+p.getZ(i);
    if(j)for(let b=0;b<4;b++){
      const weight=w.getComponent(i,b);
      if(weight)k+='|'+j.getComponent(i,b)+':'+weight;
    }
    for(const a of morph)k+=';'+a.getX(i)+','+a.getY(i)+','+a.getZ(i);
    return k;
  };
  return boundaries(ids,p.count,key,point);
}

export function repairFragment(ids,point){
  let count=0;
  for(const i of ids)count=Math.max(count,i+1);
  const key=i=>{
    const p=point(i);
    return [p.x,p.y,p.z].map(v=>Math.round(v*1e7)).join(',');
  };
  return boundaries(ids,count,key,point);
}
