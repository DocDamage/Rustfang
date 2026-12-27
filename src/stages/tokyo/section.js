// Decompose a concave footprint with courtyards into convex trapezoids.
// Each open interval between vertex X coordinates has fixed crossing order.
export function sections(rings){
  const xs=[...new Set(rings.flat().map(p=>p[0]))].sort((a,b)=>a-b);
  const faces=[];
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1],b=xs[i],m=(a+b)/2,edges=[];
    for(const ring of rings)for(let j=1;j<ring.length;j++){
      const [x,z]=ring[j-1],[X,Z]=ring[j];
      if((x<m)===(X<m))continue;
      const at=u=>z+(u-x)*(Z-z)/(X-x);
      edges.push([at(m),at(a),at(b)]);
    }
    edges.sort((a,b)=>a[0]-b[0]);
    for(let j=1;j<edges.length;j+=2){
      const lo=edges[j-1],hi=edges[j];
      if(hi[0]-lo[0]>.0001)faces.push([[a,lo[1]],[b,lo[2]],[b,hi[2]],[a,hi[1]]]);
    }
  }
  return faces;
}
export function area(poly){
  let n=0;
  for(let i=0;i<poly.length;i++){
    const [x,z]=poly[i],[X,Z]=poly[(i+1)%poly.length];
    n+=x*Z-X*z;
  }
  return Math.abs(n)*.5;
}
export function split(poly,dist){
  const inside=[],outside=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=dist(a),v=dist(b);
    if(u<=0)inside.push(a);
    if(u>=0)outside.push(a);
    if(u*v<0){
      const p=a.map((n,k)=>n+(b[k]-n)*u/(u-v));
      inside.push(p);outside.push(p);
    }
  }
  return [inside,outside];
}
// Subtract the intersection of radial half-planes, preserving every
// exterior convex piece exactly. Only newly exposed material emits shards.
export function puncture(faces,{u,v,r,seed},mat){
  const planes=Array.from({length:12},(_,i)=>{
    const a=i*Math.PI/6+seed,dx=Math.cos(a)*mat.grain,dz=Math.sin(a)/mat.grain;
    const d=r*(1+mat.rough*.68*Math.sin(seed*157+i*5.14));
    return ([x,z])=>(x-u)*dx+(z-v)*dz-d;
  });
  const pieces=[],holes=[];
  for(const face of faces){
    if(planes.some(dist=>face.every(p=>dist(p)>=0))){pieces.push(face);continue;}
    let rem=face;
    const out=[];
    for(const dist of planes){
      const [a,b]=split(rem,dist);
      if(area(b)>1e-9)out.push(b);
      rem=a;
      if(!rem.length)break;
    }
    if(area(rem)<.00001)pieces.push(face);
    else{pieces.push(...out);holes.push(rem);}
  }
  return {pieces,holes};
}
